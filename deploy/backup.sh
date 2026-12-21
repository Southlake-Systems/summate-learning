#!/bin/sh
# Back up the database, check the copy can be read, and keep the last 30.
# Reads the connection from backend/.env. Usage: deploy/backup.sh [folder]
set -eu
umask 077
root=$(cd "$(dirname "$0")/.." && pwd)
folder=${1:-$root/backups}
value() { sed -n "s/^$1=//p" "$root/backend/.env" | tail -1 | tr -d "\"'"; }
PGPASSWORD=$(value DB_PASSWORD); export PGPASSWORD
name=$(value DB_NAME)
mkdir -p "$folder"
file="$folder/$name-$(date +%Y%m%d-%H%M%S).dump"
pg_dump --format=custom --host="$(value DB_HOST)" --port="$(value DB_PORT)" --username="$(value DB_USER)" --file="$file.part" "$name"
pg_restore --list "$file.part" > /dev/null
mv "$file.part" "$file"
ls -1t "$folder/$name"-*.dump | tail -n +31 | while read -r old; do rm -- "$old"; done
echo "Saved $file"
