#!/bin/sh
set -eu
umask 077
until mc alias set local http://minio:9000 "$MINIO_USER" "$MINIO_PASSWORD" >/dev/null 2>&1; do sleep 2; done
while :; do
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  folder="/backups/$stamp"
  mkdir -p "$folder/media"
  if ! mc mirror --overwrite local/rxlogix "$folder/media"; then
    echo "media_backup_failed" >&2
    exit 1
  fi
  date -u > "$folder/media-ok"
  echo "media_backup_completed $stamp"
  sleep 86400
done
