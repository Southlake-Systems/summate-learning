#!/bin/sh
# Run on every deploy, after the new code is in place and before the server restarts.
set -eu
cd "$(dirname "$0")/../backend"
uv sync --locked --no-dev
uv run --no-sync python manage.py check --deploy
uv run --no-sync python manage.py migrate --noinput
uv run --no-sync python manage.py setup_cms
uv run --no-sync python manage.py collectstatic --noinput
