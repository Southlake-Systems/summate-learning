#!/bin/sh
# Django for `roxey up`. roxey assigns the port and exports PORT.
exec uv run python manage.py runserver "0.0.0.0:${PORT:-8000}"
