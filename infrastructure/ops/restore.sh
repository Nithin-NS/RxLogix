#!/bin/sh
set -eu
case "${RESTORE_DATABASE:-}" in
  restore_[a-z0-9_]*) ;;
  *) echo "Set a new database name beginning restore_." >&2; exit 1 ;;
esac
case "$RESTORE_DATABASE" in *[!a-z0-9_]*) echo "Invalid database name." >&2; exit 1 ;; esac
case "${RESTORE_FILE:-}" in /backups/*/*.dump) ;; *) echo "Choose a backup dump under /backups." >&2; exit 1 ;; esac
test -f "$RESTORE_FILE"
pg_restore --list "$RESTORE_FILE" >/dev/null
createdb "$RESTORE_DATABASE"
pg_restore --exit-on-error --no-owner --no-privileges --dbname="$RESTORE_DATABASE" "$RESTORE_FILE"
echo "Restored into new database $RESTORE_DATABASE"
