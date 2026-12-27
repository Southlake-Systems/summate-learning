#!/bin/sh
# API container startup: migrate, ensure roles exist, seed only a brand-new
# database, create the owner if configured, then run gunicorn. Static files are
# collected at image build time.
set -e

if [ "${AUTO_MIGRATE:-true}" = "true" ]; then
  python manage.py migrate --no-input
fi

# Idempotent: creates/updates the Marketing, Admissions and Hiring roles.
python manage.py setup_cms

# Starting content only on a fresh database. seed_content fills blanks, but we
# skip it once any course exists so staff edits and removals are never undone.
if ! python manage.py shell -c "from courses.models import Course; import sys; sys.exit(0 if Course.objects.exists() else 1)" >/dev/null 2>&1; then
  python manage.py seed_content
fi

# The blog moved into the CMS after launch, so a database that already has
# courses still needs the starting posts once.
if ! python manage.py shell -c "from blog.models import BlogPost; import sys; sys.exit(0 if BlogPost.objects.exists() else 1)" >/dev/null 2>&1; then
  python manage.py import_blog
fi

# Optional first-boot superuser. Skipped when no password is configured or the
# account already exists.
if [ -n "${DJANGO_SUPERUSER_PASSWORD:-}" ]; then
  python manage.py shell -c "
import os
from django.contrib.auth import get_user_model

User = get_user_model()
username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'admin')
if User.objects.filter(username=username).exists():
    print('superuser already exists:', username)
else:
    User.objects.create_superuser(
        username=username,
        email=os.environ.get('DJANGO_SUPERUSER_EMAIL', ''),
        password=os.environ['DJANGO_SUPERUSER_PASSWORD'],
    )
    print('superuser created:', username)
"
fi

exec gunicorn config.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers "${GUNICORN_WORKERS:-2}" \
  --timeout "${GUNICORN_TIMEOUT:-60}" \
  --access-logfile - \
  --error-logfile - \
  --no-control-socket
