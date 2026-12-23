#!/bin/sh
# Back up the Postgres database from the compose stack and upload the dump to
# S3. Runs on the VPS (systemd timer or cron), not inside a container.
#
# Needs:
#   - /dev/shm/summate-env and /dev/shm/summate-secrets.yml (run Deploy config
#     after a reboot to recreate them)
#   - AWS credentials for the backup IAM user in ~/.aws/credentials (or the
#     environment) with PutObject on s3://$BACKUP_S3_BUCKET/postgres/*
#
# Usage: deploy/backup.sh
set -eu
umask 077

DEPLOY_DIR="${DEPLOY_DIR:-/opt/summate}"
BUCKET="${BACKUP_S3_BUCKET:-summate-learning-backups}"
REGION="${AWS_REGION:-ap-south-1}"
WORK="${BACKUP_DIR:-/var/backups/summate}"
KEEP="${BACKUP_KEEP:-30}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
FILE="$WORK/summate_db-$STAMP.dump"

if [ ! -f /dev/shm/summate-env ] || [ ! -f /dev/shm/summate-secrets.yml ]; then
  echo "Compose config/secrets missing from /dev/shm; run the Deploy config workflow after a reboot." >&2
  exit 1
fi

mkdir -p "$WORK"
COMPOSE="docker compose --env-file /dev/shm/summate-env -f $DEPLOY_DIR/docker-compose.yml -f /dev/shm/summate-secrets.yml"

# Dump from the running db container over its local socket.
$COMPOSE exec -T db pg_dump -U postgres -Fc summate_db > "$FILE.part"

# Verify the dump can be read before keeping it.
CID="$($COMPOSE ps -q db)"
docker cp "$FILE.part" "$CID:/tmp/summate-backup-check.dump"
$COMPOSE exec -T db pg_restore --list /tmp/summate-backup-check.dump > /dev/null
$COMPOSE exec -T db rm -f /tmp/summate-backup-check.dump
mv "$FILE.part" "$FILE"

# Upload off-site. Bucket lifecycle expires old objects; local copies are
# pruned here after the upload succeeds.
aws s3 cp "$FILE" "s3://$BUCKET/postgres/$(basename "$FILE")" \
  --region "$REGION" --sse AES256 --only-show-errors

ls -1t "$WORK"/summate_db-*.dump | tail -n +"$((KEEP + 1))" | while read -r old; do
  rm -- "$old"
done

echo "Saved $FILE and uploaded to s3://$BUCKET/postgres/"
