# Running it in production

Two services: the website (`clients/web/site`, Next.js) and the CMS (`backend`, Django and Wagtail) with a PostgreSQL database.

## Settings

Fill in `backend/.env` from `backend/.env.example`, and the website's variables from `clients/web/site/.env.example`. `REVALIDATE_SECRET` must match on both. Django won't start without `SECRET_KEY` and `ALLOWED_HOSTS`.

## Each deploy

1. `deploy/backup.sh`
2. `deploy/release.sh`
3. Restart Django: `uv run --no-sync gunicorn config.wsgi --bind 127.0.0.1:8000 --workers 3`
4. Build and restart the website. Django must be running first, because the build reads its content.

On a new database, also run `python manage.py seed_content` for the starting content and `python manage.py createsuperuser` for the first owner. Add everyone else in the admin, under Settings, and give each person a role: Marketing, Admissions or Hiring.

The admin is at `/cms/`. The website needs `/site/`, `/courses/`, `/careers/`, `/preview/` and `/go/apply/`.

## Timed jobs

```cron
# Banners and other content with a "go live" or "expiry" time. Without this, scheduling does nothing.
*/5 * * * * cd /srv/summate/backend && .venv/bin/python manage.py publish_scheduled
# Nightly backup. Copy the folder to another machine too.
30 2 * * * /srv/summate/deploy/backup.sh /srv/backups
```

## Restoring a backup

Restore into a new database, check it, then point `DB_NAME` at it.

```sh
createdb summate_restored
pg_restore --no-owner --dbname=summate_restored /srv/backups/FILE.dump
```
