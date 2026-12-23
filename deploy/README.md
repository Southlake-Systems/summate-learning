# Production deploy

One VPS (AWS Lightsail, Ubuntu 24.04) runs the whole stack with Docker Compose
behind Cloudflare: the public website (`clients/web/site`, Next.js), the CMS
and content API (`backend`, Django + Wagtail), Postgres, a scheduler for
Wagtail's `publish_scheduled`, and Caddy. CI builds images to GHCR and deploys
over SSH. There is no git checkout and no `.env` file on the server.

```
Cloudflare (proxied, Full Strict)
  └─ Caddy :443 (Cloudflare Origin CA cert)
       ├─ www.summatelearning.com  -> web     (Next.js site)
       ├─ summatelearning.com      -> 301 https://www.summatelearning.com
       └─ cms.summatelearning.com  -> backend (Django + Wagtail + gunicorn)
  backend, scheduler -> db (postgres:17)
  web -> backend:8000 (content API, previews)
  backend -> web:3000 (POST /api/revalidate on publish)
  web -> AWS S3 bucket summate-learning-blogs (blog/posts.json)
  nightly systemd timer -> pg_dump -> AWS S3 bucket summate-learning-backups
```

| File | What |
|---|---|
| `docker-compose.yml` | The stack. Needs the CI-rendered secrets override to `up`. |
| `caddy/` | Caddy wrapper that issues the Cloudflare Origin CA cert on first boot. |
| `.env.example` | Every GitHub Environment `Production` secret and variable, with defaults. |
| `bootstrap.sh` | One-time VPS setup (Docker, AWS CLI, zram swap, ufw, `/opt/summate`). |
| `backup.sh` | Nightly `pg_dump` -> verify -> upload to S3. |
| `systemd/` | Timer + service for the nightly backup. |

## How a deploy works

- `Backend` / `Web` workflows run on pushes to `main` that touch their folder:
  check -> build image (`ghcr.io/southlake-systems/summate-learning/backend` or
  `/web`, tags `:latest` and `:sha-<commit>`) -> `deploy-prod.yml`.
- `Web` builds need a reachable CMS: the build job starts a throwaway Postgres
  + Django seeded on the runner and builds with host networking and
  `INTERNAL_API_BASE=http://127.0.0.1:8000`. At runtime compose sets
  `http://backend:8000`, which `/go/apply` reads per request.
- `Deploy config` runs when `deploy/**` changes (or manually).
- `deploy-prod.yml` restarts `caddy` when `deploy/caddy/Caddyfile` changed
  since the last deploy. Caddy reads the bind-mounted file when it boots and
  `docker compose up` does not recreate a container for a mounted-file change,
  so without this a new host or route would keep being served by the old
  config.
- `deploy-prod.yml` rsyncs this folder to `/opt/summate`, renders secrets to
  `/dev/shm` (RAM) on the runner and the VPS, and runs
  `docker compose pull && up -d --wait`. Secrets reach containers only as
  `/run/secrets/<name>` files; the image's `docker/entrypoint-secret-shim`
  exports them as env vars (`db_password` -> `DB_PASSWORD`). Containers are
  recreated only when a secret's value changes.
- The backend container runs migrations on start (`AUTO_MIGRATE=true`), then
  `setup_cms`; it seeds starting content only when the database has no courses
  yet (so staff edits are never reverted). `scheduler` waits for it to be
  healthy.

## One-time setup

1. **Lightsail.** Attach a static IP to the instance. In Networking → IPv4
   firewall allow TCP 22, 80, 443 and UDP 443.
2. **VPS.** `scp deploy/bootstrap.sh ubuntu@<ip>:/tmp/ && ssh ubuntu@<ip> 'GHCR_LOGIN=false sudo -E bash /tmp/bootstrap.sh'`
   (CI logs the box into GHCR on every deploy).
3. **Cloudflare DNS.** Add `summatelearning.com` to Cloudflare and switch the
   registrar nameservers to the two Cloudflare gives you. Records, all
   **proxied**: `A @`, `A www`, `A cms` → static IP. SSL/TLS → **Full (strict)**.
   Optional: Always Use HTTPS, and Authenticated Origin Pulls.
4. **Origin cert token.** Cloudflare → My Profile → API Tokens → custom token
   with *Zone → SSL and Certificates → Edit* on `summatelearning.com`. Save as
   `CF_API_TOKEN`. Caddy uses it once to issue a 15-year Origin CA cert for
   `summatelearning.com, *.summatelearning.com` (stored in the `caddy_origin`
   volume).
5. **Blog S3 bucket.** Create private bucket `summate-learning-blogs` in
   `ap-south-1` (Block all public access, ACLs disabled, default SSE-S3,
   versioning on). Bucket policy and IAM user policy are in
   `docs/deploy-plan.md` §3.8. Put the IAM user's key pair in the GitHub
   `Production` environment secrets `AWS_ACCESS_KEY_ID` /
   `AWS_SECRET_ACCESS_KEY`.
   - App code assumes `S3_BLOG_KEY=blog/posts.json` and sends
     `ServerSideEncryption: AES256` on writes.
6. **Backup S3 bucket.** Create private bucket `summate-learning-backups` in
   `ap-south-1` (Block all public access, default SSE-S3; lifecycle rule to
   expire `postgres/*` after 35 days). Bucket policy and IAM user policy are in
   `docs/deploy-plan.md` §3.9. On the VPS, put the `summate-learning-backup`
   user's credentials in `/home/ubuntu/.aws/credentials` (mode 600), then:
   ```bash
   sudo cp /opt/summate/systemd/summate-backup.service /etc/systemd/system/
   sudo cp /opt/summate/systemd/summate-backup.timer /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now summate-backup.timer
   ```
7. **GitHub.** Settings → Environments → `Production`. Add the secrets and
   variables from `.env.example` (note `.env.example` also says `Production`
   is the environment name; the repo already has `Production` and `Preview`).
   `NEXT_PUBLIC_*` are build args, so they go in the repository's Actions
   variables. For SSH, create a deploy key
   (`ssh-keygen -t ed25519 -f summate-deploy -N ''`), append
   `summate-deploy.pub` to `~ubuntu/.ssh/authorized_keys`, and store the
   private key as `PROD_SSH_PRIVATE_KEY`.
8. Run **Backend** and **Web** once (Actions → Run workflow) to build the first
   images; each ends with a deploy. Run **Deploy config** after adding or
   rotating secrets.

## Operating

On the VPS (`/opt/summate`). Compose needs the rendered env/secrets files, so
use this alias:

```bash
alias dc='docker compose --env-file /dev/shm/summate-env -f /opt/summate/docker-compose.yml -f /dev/shm/summate-secrets.yml'
dc ps
dc logs -f backend            # also: web, scheduler, caddy, db
dc exec backend /app/docker/entrypoint-secret-shim python manage.py shell
dc exec db psql -U postgres summate_db
```

`exec` skips the image's entrypoint, which is what turns the secret files into
env vars, so run every `manage.py` command through
`/app/docker/entrypoint-secret-shim`. Without it Django has no `DB_PASSWORD`
and fails with `fe_sendauth: no password supplied`. Same for the web image:
`dc exec web /usr/local/bin/entrypoint-secret-shim ...`.

- **After a VPS reboot**, `/dev/shm` is empty and the containers can't mount
  their secrets (and the backup script can't find the compose files). Re-run
  the **Deploy config** workflow.
- **Rotate a secret.** Change it in the GitHub Environment `Production` and
  re-run **Deploy config**; the containers using it are recreated.
- **Roll back.** Revert the commit on `main`; the app's workflow rebuilds and
  deploys it. Previous images remain in GHCR tagged `sha-<commit>`.
- **Superuser / roles.** The first boot creates a superuser only if
  `DJANGO_SUPERUSER_PASSWORD` is set and the username doesn't exist. Roles
  (Marketing, Admissions, Hiring) are refreshed on every start by
  `setup_cms`. Add everyone else in Wagtail under Settings → Users.
- **Content.** The site builds from the seeded content on the first deploy;
  `seed_content` only runs on a database with no courses. If you need a fresh
  database seeded manually:
  `dc exec backend /app/docker/entrypoint-secret-shim python manage.py seed_content`.
- **Scheduled content.** `scheduler` runs `python manage.py publish_scheduled`
  every 5 minutes and triggers website revalidation. Check its logs if a
  scheduled banner or job does not appear.
- **Blog studio.** `/blogs/admin` on the site, password in
  `BLOG_ADMIN_PASSWORD`. Posts are stored in S3 (`blog/posts.json`); S3
  versioning keeps history if a bad save needs undoing.
- **Backups.** `deploy/backup.sh` writes
  `/var/backups/summate/summate_db-<UTC timestamp>.dump`, verifies it with
  `pg_restore --list` inside the db container, uploads it to
  `s3://summate-learning-backups/postgres/` with SSE-S3, and keeps the last 30
  local dumps. Test a restore occasionally:
  ```bash
  aws s3 cp s3://summate-learning-backups/postgres/<file>.dump /tmp/restore.dump
  docker run --rm -e POSTGRES_PASSWORD=test -d --name summate-restore-test postgres:17
  sleep 5
  docker cp /tmp/restore.dump summate-restore-test:/tmp/restore.dump
  docker exec summate-restore-test createdb -U postgres summate_restored
  docker exec summate-restore-test pg_restore -U postgres --no-owner -d summate_restored /tmp/restore.dump
  docker rm -f summate-restore-test
  ```
- **Wagtail media.** Unused for now (Images/Documents are hidden from the
  menu). If uploads are enabled later, point Wagtail storage at S3 and mount a
  bucket — there is no media volume on the server.
