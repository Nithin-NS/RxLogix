#!/bin/sh
set -eu
umask 077
while :; do
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  folder="/backups/$stamp"
  mkdir -p "$folder"
  for database in rxlogix safety; do
    if ! pg_dump --format=custom --file="$folder/$database.dump" "$database"; then
      echo "database_backup_failed" >&2
      exit 1
    fi
    pg_restore --list "$folder/$database.dump" >/dev/null
  done
  date -u > "$folder/database-ok"
  echo "database_backup_completed $stamp"
  sleep 86400
done
