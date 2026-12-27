# Deployment plan — Summate Learning

> **Update, 23 December 2026: no Cloudflare.** DNS stays with the current
> provider and points straight at the server (`13.232.246.92`, 2 GB). Caddy
> uses the stock `caddy:2-alpine` image with Let's Encrypt certificates, so
> there is no `CF_API_TOKEN`, Origin CA certificate, `caddy_origin` volume or
> custom Caddy image. Where the text below mentions Cloudflare, this note and
> `deploy/README.md` win.

Status: **implemented in the repo** (Phase 0–2), awaiting the first VPS deploy.
Modelled on the Oru Idli production setup (`../idli/deploy`), adapted for
Summate's two services, its build-time CMS dependency, and its S3 blog and
backup storage. **One VPS runs the whole stack** — Caddy, the Next.js site,
Django/Wagtail, Postgres and the scheduler — exactly like Idli.

Already done: GitHub Environment `Production` exists and holds
`AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` for the blog bucket; the
confirmed decisions are `cms.summatelearning.com` for the admin, env-based
superuser creation, and S3 for backups.

> **Superseded:** the blog now lives in the CMS database. The S3 blog bucket, its IAM user and `BLOG_ADMIN_PASSWORD` below are no longer used. See `deploy/README.md`.

## 1. What Summate runs today

Two services and one database:

| Piece | Where | Notes |
|---|---|---|
| Public website | `clients/web/site` | Next.js 14 App Router, `output: "standalone"`, port 3000. Server-side fetches the CMS at `INTERNAL_API_BASE` with cache tag `content` (`revalidate: 300`). `/api/revalidate` refreshes it. Blog studio at `/blogs/admin`; blog JSON will be stored in a private AWS S3 bucket (§3.2). |
| CMS + content API | `backend/` | Django 6 + Wagtail 8, gunicorn, whitenoise static files, Postgres 17. Admin at `/cms/`. Publish signals call `REVALIDATE_URL`. |
| Database | Postgres | No PostGIS, no Redis, no Celery. |

The previous deployment files were host-based and not containerised:
`deploy/release.sh` ran `uv sync` + `migrate` + `setup_cms` + `collectstatic`
on the server, `deploy/backup.sh` read `backend/.env`, and a host cron ran
`publish_scheduled`. This assumed a git checkout, a `.env` on disk and a host
Python/Node toolchain. They have been replaced by the Docker stack below.

### What the Idli architecture gives us

- One Lightsail VPS, Docker Compose behind Cloudflare (proxied, Full Strict).
- CI builds images to GHCR on pushes to `main`; SSH deploy pulls and
  `up -d --wait`. No git checkout and no `.env` on the server.
- Caddy terminates TLS using a Cloudflare Origin CA cert issued by a small
  wrapper image.
- Secrets live in the GitHub Environment `Production`, are rendered to tmpfs
  (`/dev/shm`) on runner and VPS, mounted as `/run/secrets/<name>`, and
  exported to env vars by an entrypoint shim. Only changed secrets recreate
  containers.
- Reboot caveat: `/dev/shm` is cleared, so re-run **Deploy config**.

### What must change for Summate

1. **The website image needs a live CMS at build time.** `layout.tsx`
   (`generateMetadata`) and `generateStaticParams` call the content API during
   `next build`; build fails without seeded content. Idli's web images build
   without the backend. Also `next.config.mjs` serialises the `/go/apply`
   rewrite at build time, so the build-time and runtime `INTERNAL_API_BASE`
   must be the same reachable value (`http://backend:8000`).
2. **No Celery beat.** Wagtail's `publish_scheduled` still needs to run every
   five minutes.
3. **Blog state.** Decision: store the blog JSON in a private **AWS S3**
   bucket (not on the VPS). This replaces the Vercel Blob path and the local
   `data/blogs.json` store in production; the site code needs an S3 adapter
   (`@aws-sdk/client-s3`).
4. **Only two app images** (`backend`, `web`) plus `caddy`, `db` and a tiny
   `scheduler` container.
5. **Existing `deploy/release.sh` / `backup.sh`** assume host `.env` and a
   git checkout; they must be retired/replaced.

## 2. Target architecture

```
Cloudflare (proxied, Full Strict)
  └─ Caddy :443 (Cloudflare Origin CA cert)
       ├─ www.summatelearning.com  -> web     (Next.js site, :3000)
       ├─ summatelearning.com      -> 301 https://www.summatelearning.com
       └─ cms.summatelearning.com  -> backend (Django + gunicorn, :8000)
                                       ├─ /cms/     Wagtail admin
                                       ├─ /site/, /courses/, /careers/, /preview/, /go/apply/  content API
                                       └─ /health/  readiness probe

compose network "summate" (internal):
  backend ──► db (Postgres 17)
  web     ──► backend:8000        (content API, preview)
  backend ──► web:3000            (POST /api/revalidate, internal only)
  scheduler (same image as backend) ──► db + web, runs publish_scheduled every 5 min

volumes:
  pgdata      Postgres data
  caddy_data / caddy_config / caddy_origin
```

Decisions baked into this plan:

- **Hostnames:** `www.summatelearning.com` for the site (matches
  `SITE_URL` and existing apex → www redirect), `summatelearning.com` redirects
  at Caddy (and keep the Next redirect as a fallback), `cms.summatelearning.com`
  for Django/Wagtail. No public API hostname is needed: the browser never calls
  the content API; the site proxies `/go/apply/*` server-side.
- **VPS:** AWS Lightsail Ubuntu 24.04, 2 GB is enough (CI builds the Next
  image, not the VPS). Static IP; firewall TCP 22/80/443, UDP 443.
- **Images:** `ghcr.io/southlake-systems/summate-learning/backend` and
  `.../web`, tags `latest` and `sha-<commit>`. Caddy is built on the VPS from
  `deploy/caddy` (wrapper image).
- **Postgres:** `postgres:17` (matches CI), DB `summate_db`, user `postgres`.
  `POSTGRES_PASSWORD_FILE` reads `/run/secrets/db_password`.
- **Blog storage: AWS S3.** Private bucket (e.g. `summate-learning-blogs`,
  region `ap-south-1`), object key `blog/posts.json`, versioning on. The `web`
  container gets a dedicated IAM user's keys as secrets and reads/writes the
  JSON object. Keep the local `data/blogs.json` path for development only
  (seed fallback if the S3 object is missing). Bucket policy and IAM policy
  are in §3.8.
- **Wagtail media:** currently unused (images/documents removed from the menu).
  No media volume for now. If uploads are enabled later, add R2 (Idli's
  pattern) rather than host state.

## 3. Workstreams

### 3.1 Backend image

Add `backend/Dockerfile`, `backend/.dockerignore`,
`backend/docker/entrypoint-secret-shim`, and update `backend/startup.sh`.

- Multi-stage `python:3.13-slim`: `uv sync --frozen --no-dev` into `/opt/venv`;
  runtime copies the venv + app, installs nothing extra that wheels don't
  cover (Pillow wheels are in `uv.lock`).
- Build-time `collectstatic` with a dummy `SECRET_KEY` (whitenoise manifest
  storage), matching Idli.
- Non-root user, expose 8000, `ENTRYPOINT ["/app/docker/entrypoint-secret-shim"]`,
  `CMD ["./startup.sh"]`.
- `startup.sh`:
  1. `python manage.py migrate --no-input` when `AUTO_MIGRATE=true`.
  2. `python manage.py setup_cms` (idempotent — roles only; previously run
     every deploy by `release.sh`).
  3. `python manage.py seed_content` only when the database has no courses
     yet (fresh DB), so staff edits/removals are never reverted.
  4. Optional superuser creation when `DJANGO_SUPERUSER_PASSWORD` is set and
     the username does not exist (`DJANGO_SUPERUSER_USERNAME`/`EMAIL`/
     `PASSWORD`); `User` extends `AbstractUser`.
  5. `gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers
     ${GUNICORN_WORKERS:-2} --timeout ${GUNICORN_TIMEOUT:-60}`.
- Healthcheck: `GET http://127.0.0.1:8000/health/` (runs `SELECT 1`).
- `.dockerignore`: `.env`, `.venv`, `__pycache__`, `staticfiles`, `media`,
  tests (optional), local sqlite/dumps.

### 3.2 Website image

Add `clients/web/site/Dockerfile` and `.dockerignore`.

- Multi-stage `node:22-slim`:
  1. `npm ci` (build deps).
  2. `npm run build` with build args `INTERNAL_API_BASE=` and
     `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.
  3. Runtime stage copies `.next/standalone`, `.next/static`, `public`, and
     the seed `data/blogs.json`; runs `node server.js` as non-root on port 3000
     (`PORT=3000`, `HOSTNAME=0.0.0.0`).
- Runtime env: `INTERNAL_API_BASE=http://backend:8000` (rewrites + runtime
  fetches), `BLOG_ADMIN_PASSWORD` secret, `REVALIDATE_SECRET` secret, S3 blog
  config (`AWS_REGION=ap-south-1`, `S3_BLOG_BUCKET`, `S3_BLOG_KEY=blog/posts.json`)
  and the `aws_access_key_id` / `aws_secret_access_key` secrets.
- `lib/blogs.ts` now uses `@aws-sdk/client-s3` (`GetObjectCommand`,
  `PutObjectCommand` with `ContentType: application/json`,
  `ServerSideEncryption: "AES256"`), falling back to the local file when no
  bucket is configured.
- **Build-time CMS dependency.** In the web build workflow, run a throwaway
  seeded CMS on the runner before `docker build`:
  - Postgres 17 service container, `uv sync --locked`, `migrate`,
    `seed_content`, `setup_cms`, start Django on `127.0.0.1:8000`.
  - Build with BuildKit `network: host` and
    `INTERNAL_API_BASE=http://127.0.0.1:8000`. At runtime the container sets
    `INTERNAL_API_BASE=http://backend:8000` over the compose network.
  - The old `next.config.mjs` `/go/apply` rewrite (which serialised the
    backend URL at build time) is replaced by a runtime route handler
    `app/go/apply/[...path]/route.ts`, so only build-time fetches carry the
    build address.
  - Keep `NEXT_PUBLIC_*` as repository Actions variables (Idli's pattern),
    not Environment secrets, because the build job runs outside `Production`.
- `BLOG_ADMIN_PASSWORD` is a secret; blog admin cookie is already
  `secure` + `httpOnly` in production.

### 3.3 Compose stack (`deploy/docker-compose.yml`)

Services:

| Service | Image | Notes |
|---|---|---|
| `db` | `postgres:17` | `POSTGRES_PASSWORD_FILE=/run/secrets/db_password`, `pgdata` volume, healthcheck `pg_isready`. |
| `backend` | GHCR backend | Secrets per §3.5; env defaults in compose; depends on `db` healthy; healthcheck `/health/`. |
| `web` | GHCR web | `INTERNAL_API_BASE=http://backend:8000`, `REVALIDATE_SECRET`, `BLOG_ADMIN_PASSWORD`, S3 blog env + AWS secret keys, depends on `backend`. |
| `scheduler` | GHCR backend | Same env/secrets as backend, `cap_drop: ALL`, `pids_limit`. Runs `publish_scheduled` every 5 minutes (see below); depends on `backend` healthy. |
| `caddy` | built `./caddy` | Ports 80/443/443-udp, `caddy_*` volumes, `cf_api_token` secret, bind-mounted Caddyfile. |

- Reuse Idli's hardening blocks (`cap_drop: ["ALL"]`,
  `no-new-privileges:true`, `pids_limit`, `mem_limit` per service; suggested:
  db 384m, backend 512m, web 448m, scheduler 192m, caddy 128m).
- Compose secrets are declared **only** in the CI-rendered override
  `/dev/shm/summate-secrets.yml`, so the base compose file cannot `up` without
  secrets (same intentional failure mode as Idli).
- `scheduler` command: a small loop over the secret shim, e.g.
  ```sh
  entrypoint-secret-shim sh -c 'while :; do
    python manage.py publish_scheduled;
    sleep 300;
  done'
  ```
  (or a `sleep` that tolerates signal exit with `trap`/`sleep & wait`). This
  keeps the schedule in compose rather than a host cron. `publish_scheduled`
  calls `refresh_website`, so scheduled banners/jobs hit the same revalidation
  path.
- `web` healthcheck: HTTP 200 on `http://127.0.0.1:3000/` (or a dedicated
  lightweight route if `/` is heavy).
- Web revalidation: `REVALIDATE_URL=http://web:3000/api/revalidate`; both
  `backend` and `web` mount `revalidate_secret`. Optionally block
  `/api/revalidate` from outside at Caddy since only the backend container
  needs it.

### 3.4 Caddy

Port `deploy/caddy/{Dockerfile,entrypoint.sh,Caddyfile}` from Idli:

- `entrypoint.sh` fetches a Cloudflare Origin CA cert for
  `summatelearning.com,*.summatelearning.com` using `CF_API_TOKEN` on first
  boot, stores it in `caddy_origin`, then drops to the `caddy` user.
- `Caddyfile`:
  - `www.summatelearning.com` → `reverse_proxy web:3000`
  - `summatelearning.com` → permanent redirect to `https://www.summatelearning.com{uri}`
  - `cms.summatelearning.com` → `reverse_proxy backend:8000`, with
    Cloudflare trusted proxies / `client_ip_headers CF-Connecting-IP` and
    `X-Forwarded-For {client_ip}` (so `SECURE_PROXY_SSL_HEADER` and client IPs
    are right). Request body limit ~25 MB.
- Restart Caddy when `deploy/caddy/Caddyfile` changes (hash check in the
  deploy workflow, as in Idli).

### 3.5 Secrets and configuration

GitHub Environment `Production` (secrets):

| Secret | Used by | Required |
|---|---|---|
| `PROD_SSH_PRIVATE_KEY`, `PROD_SSH_USER`, `PROD_SSH_HOST` (`PROD_SSH_PORT` optional) | deploy job only | yes |
| `DB_PASSWORD` | db, backend, scheduler, backups | yes |
| `SECRET_KEY` | backend, scheduler | yes |
| `CF_API_TOKEN` | caddy (one-time cert issue) | yes |
| `REVALIDATE_SECRET` | backend, scheduler, web | yes |
| `BLOG_ADMIN_PASSWORD` | web | yes (blog studio locks without it) |
| `AWS_ACCESS_KEY_ID` | web | yes (blog S3 IAM user) |
| `AWS_SECRET_ACCESS_KEY` | web | yes (blog S3 IAM user) |
| `DJANGO_SUPERUSER_PASSWORD` (optional, with `DJANGO_SUPERUSER_USERNAME`/`EMAIL`) | backend | only for first-boot superuser |
| `GHCR_PULL_USER` / `GHCR_PULL_TOKEN` (optional) | deploy job / VPS docker login | optional |

GitHub Environment `Production` (variables → `/dev/shm/summate-env`):

| Variable | Default in compose |
|---|---|
| `ALLOWED_HOSTS` | `cms.summatelearning.com,www.summatelearning.com,backend,localhost,127.0.0.1` |
| `CSRF_TRUSTED_ORIGINS` | `https://cms.summatelearning.com` |
| `ADMIN_URL` | `https://cms.summatelearning.com` |
| `FRONTEND_URL` | `https://www.summatelearning.com` |
| `REVALIDATE_URL` | `http://web:3000/api/revalidate` |
| `GUNICORN_WORKERS`, `GUNICORN_TIMEOUT`, `AUTO_MIGRATE` | `2`, `60`, `true` |
| `AWS_REGION`, `S3_BLOG_BUCKET`, `S3_BLOG_KEY` | `ap-south-1`, `summate-learning-blogs`, `blog/posts.json` |
| `CADDY_ACME_EMAIL`, `CF_ORIGIN_HOSTNAMES` | `ops@summatelearning.com`, `summatelearning.com,*.summatelearning.com` |

Repository Actions **variables** (build-time, not in `deploy/.env.example`):
`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.

Add `deploy/.env.example` describing every key above (mirroring Idli's
reference file). Keep `backend/.env.example` and `clients/web/site/.env.example`
for local development only.

### 3.6 CI / deploy workflows

- Keep existing `ci.yml` (PR checks: Django migrations/tests, seeded site
  build). Add `python manage.py check --deploy` to the backend check with
  production-like env.
- New reusable `build-image.yml` (Idli's: checkout, GHCR login, metadata tags
  `latest` + `sha-<commit>`, buildx, GHA cache). Image names must be lowercase
  (`ghcr.io/southlake-systems/summate-learning/<app>`).
- `backend.yml`: on push to `main` touching `backend/**` → test → build →
  deploy.
- `web.yml`: on push to `main` touching `clients/web/site/**` → typecheck
  (`tsc --noEmit`) → build with the runner-side CMS from §3.2 (host network)
  → deploy.
- `deploy-config.yml`: on push touching `deploy/**` or the deploy workflows →
  deploy.
- `deploy-prod.yml` (port Idli's):
  1. SSH key + `known_hosts`.
  2. Render non-secret env from `vars` (excluding `NEXT_PUBLIC_*`) and each
     secret to stable content-hashed files in `/dev/shm/summate-sec-*`,
     write the compose override binding each current secret name to its file
     (built from the hashes list, never a glob), write hashes; fail if a
     required secret is missing.
  3. `rsync --delete` `deploy/` (excluding docs/bootstrap) to `/opt/summate`;
     `scp` tmpfs files to VPS `/dev/shm`.
  4. Stream a GHCR login token to the VPS.
  5. Over SSH, under `flock /tmp/summate-deploy.lock`:
     `docker compose --env-file /dev/shm/summate-env -f docker-compose.yml -f
     /dev/shm/summate-secrets.yml pull --ignore-buildable`,
     `up -d --build --remove-orphans --wait --wait-timeout 300` (with
     `--force-recreate` only when secret hashes changed), restart Caddy when
     its Caddyfile hash changed, record state in
     `$HOME/.local/state/summate`, prune images.
  6. Always remove rendered secrets from the runner.
- Concurrency: `deploy-prod-${{ github.workflow }}`, no cancel.
- Rollback: revert commit on `main` (workflow rebuilds and deploys); or
  manually retag/pin the previous `sha-<commit>` image on the VPS.

### 3.7 Bootstrap and operations

- Port Idli's `deploy/bootstrap.sh` with `/opt/summate`:
  Docker + compose plugin, zram swap (secrets never page to disk),
  `logind RemoveIPC=no` + linger for the deploy user (keeps `/dev/shm` secret
  files alive across SSH logouts), stop/disable host nginx/apache, ufw
  22/80/443, deploy dir owned by deploy user, no git clone / no app source.
- Rewrite `deploy/README.md` for the new stack (topology, one-time setup,
  operating commands with the `dc` alias, reboot caveat, secret rotation,
  rollback, backup/restore, `publish_scheduled` note, content seeding).
- **Backups (automated from day one):** `deploy/backup.sh` runs on the VPS
  without a `.env`:
  - nightly systemd timer (`deploy/systemd/summate-backup.timer`, 02:30,
    `Persistent=true`) runs `docker compose exec -T db pg_dump -U postgres -Fc
    summate_db` to a `.part` file, verifies with `pg_restore --list` inside the
    db container, renames atomically, uploads to S3 with SSE-S3, and keeps the
    last 30 local dumps.
  - Blog history is versioned in S3; backup IAM/bucket policies are in §3.9.
  - Document restore into a scratch DB and perform one restore test before
    launch.
- **Retired** the old host-based `deploy/release.sh` and `.env`-reading
  backup flow; `backend/.env` and `clients/web/site/.env` are local dev files
  only.
- **Do not deploy before the CMS branch is on `main`.** `feat/cms-wagtail` is
  the current branch and the site build depends on the CMS content API and
  seed data.
- Monitoring: uptime checks on `https://www.summatelearning.com/` and
  `https://cms.summatelearning.com/health/`; deploy fails if healthchecks
  don't pass (`--wait`). Optional later: Sentry / error alerts.

### 3.8 Blog S3 bucket and IAM policies (no longer used)

Bucket: `summate-learning-blogs` (region `ap-south-1`), object key
`blog/posts.json`. Bucket settings: **Block all public access** on, Object
Ownership **Bucket owner enforced** (ACLs disabled), default encryption
**SSE-S3 (AES256)**, **Versioning** on. No CORS needed — only the server
container talks to S3.

**Bucket policy** (guardrails; access is granted by the IAM user policy below,
same account):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyInsecureTransport",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::summate-learning-blogs",
        "arn:aws:s3:::summate-learning-blogs/*"
      ],
      "Condition": {
        "Bool": { "aws:SecureTransport": "false" }
      }
    },
    {
      "Sid": "DenyUnencryptedObjectUploads",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::summate-learning-blogs/*",
      "Condition": {
        "StringNotEquals": { "s3:x-amz-server-side-encryption": "AES256" }
      }
    }
  ]
}
```

**IAM user policy** (`summate-learning-web`, programmatic access only):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "BlogPostsReadWrite",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::summate-learning-blogs/blog/posts.json"
    },
    {
      "Sid": "BlogBucketList",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::summate-learning-blogs"
    }
  ]
}
```

- `s3:ListBucket` is required: without it S3 answers 403 instead of 404 when
  `blog/posts.json` does not exist, so the seed fallback never runs and `/blogs`
  and the sitemap fail with a 500. Upload the current posts before launch too.
- No `s3:DeleteObject` or `s3:ListAllMyBuckets` needed.
- The app sends `ServerSideEncryption: "AES256"` on `PutObject` so the deny
  statement above is satisfied.
- Widen the resource to `blog/*` only if blog cover-image uploads are added
  later.

### 3.9 Backup S3 bucket and IAM policies

Bucket: `summate-learning-backups` (region `ap-south-1`), prefix
`postgres/`, objects encrypted with SSE-S3. Bucket settings: **Block all public
access** on, ACLs disabled, default SSE-S3, lifecycle rule expiring
`postgres/` objects after 35 days.

**Bucket policy** (guardrails):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyInsecureTransport",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::summate-learning-backups",
        "arn:aws:s3:::summate-learning-backups/*"
      ],
      "Condition": {
        "Bool": { "aws:SecureTransport": "false" }
      }
    },
    {
      "Sid": "DenyUnencryptedObjectUploads",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::summate-learning-backups/*",
      "Condition": {
        "StringNotEquals": { "s3:x-amz-server-side-encryption": "AES256" }
      }
    }
  ]
}
```

**IAM user policy** (`summate-learning-backup`, programmatic access only;
credentials stored on the VPS at `/home/ubuntu/.aws/credentials`, mode 600):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "UploadDatabaseBackups",
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::summate-learning-backups/postgres/*"
    }
  ]
}
```

- The uploader only needs `PutObject`; restores are done from an admin account
  or console. `backup.sh` passes `--sse AES256` to satisfy the bucket policy.

## 4. One-time setup checklist

1. **Lightsail:** Ubuntu 24.04 instance, static IP, firewall TCP 22/80/443 +
   UDP 443.
2. **VPS bootstrap:** copy `deploy/bootstrap.sh`, run with
   `GHCR_LOGIN=false sudo -E bash /tmp/bootstrap.sh`.
3. **Cloudflare:** `summatelearning.com` zone active (nameservers moved from
   current registrar if not already), proxied A records for `@`, `www`, `cms`
   → static IP; SSL/TLS Full (strict). Create Origin CA token (Zone → SSL and
   Certificates → Edit) for `CF_API_TOKEN`.
4. **GitHub:** Environment `Production` with secrets/variables from §3.5; SSH
   deploy key added to `ubuntu`'s `authorized_keys`; repository Actions
   variables for `NEXT_PUBLIC_*`. If GHCR packages are private, either keep the
   per-deploy `GITHUB_TOKEN` pull or set `GHCR_PULL_USER`/`GHCR_PULL_TOKEN`.
5. **First deploy:** run `Deploy config` (or push to `main`): creates
   `/opt/summate`, syncs compose + Caddy, renders secrets, pulls/builds images,
   starts the stack. Fresh database: `startup.sh` migrates + seeds content +
   creates roles; then create the owner account
   (`docker compose ... exec backend /app/docker/entrypoint-secret-shim python
   manage.py createsuperuser`) or set `DJANGO_SUPERUSER_*` and re-run Deploy
   config.
6. **Verify:**
   - `https://www.summatelearning.com/` 200, apex redirects to www,
     `https://cms.summatelearning.com/health/` returns ok,
     `https://cms.summatelearning.com/cms/` shows Wagtail login.
   - Publish a draft in Wagtail → preview opens on `/preview?token=...`, and
     publishing refreshes the live site immediately (revalidate call) and by
     itself within 5 minutes.
   - Schedule a banner for +10 minutes → `scheduler` publishes it within 5
     minutes and the site updates.
   - Blog studio saves a post → object appears in S3 and persists across a
     container recreate.
   - Reboot VPS → containers down (secrets gone) → re-run `Deploy config` →
     stack healthy; run a backup and restore into a scratch DB.

## 5. Suggested phases

| Phase | Work | Done when |
|---|---|---|
| **0 — Prep** | **Done in repo:** Dockerfiles, `.dockerignore`, secret shims, `startup.sh`, S3 blog adapter (`@aws-sdk/client-s3`), runtime `/go/apply` route handler, old `release.sh` removed. | Both images build and compose config validates. |
| **1 — Stack + config** | **Done in repo:** `deploy/docker-compose.yml`, `deploy/caddy/*`, `bootstrap.sh`, `.env.example`, compose-aware `backup.sh` + systemd timer, `deploy/README.md`. | Local/VPS smoke test: site, CMS, health, revalidate, scheduled publish, blog S3 persistence, backup/restore. |
| **2 — CI/CD** | **Done in repo:** `build-image.yml`, `test-backend.yml`, `backend.yml`, `web.yml`, `deploy-prod.yml`, `deploy-config.yml`; web build job runs seeded Django on runner with host networking. | Push to `main` builds both images to GHCR and deploys to the VPS; PR `CI passed` stays green. |
| **3 — Launch** | **Remaining:** Lightsail + Cloudflare DNS/cert, blog + backup S3 buckets and IAM users, GitHub `Production` secrets/vars (`DB_PASSWORD`, `SECRET_KEY`, `CF_API_TOKEN`, `REVALIDATE_SECRET`, `BLOG_ADMIN_PASSWORD`, `DJANGO_SUPERUSER_PASSWORD`, `PROD_SSH_*`), VPS bootstrap, first deploy, systemd backup timer, uptime monitors, restore test. | §4 verify list passes in production; staff can publish a change and see it live. |

## 6. Decisions (confirmed)

1. **Blog storage:** private AWS S3 bucket `summate-learning-blogs` (§3.8).
2. **Admin hostname:** `cms.summatelearning.com`; website on
   `www.summatelearning.com`, apex redirects to www.
3. **Superuser bootstrap:** env-based on first boot via
   `DJANGO_SUPERUSER_PASSWORD` (with `DJANGO_SUPERUSER_USERNAME` /
   `DJANGO_SUPERUSER_EMAIL`).
4. **Backups:** S3 bucket `summate-learning-backups` (§3.9), nightly systemd
   timer, 30 local dumps + S3 lifecycle 35 days.
