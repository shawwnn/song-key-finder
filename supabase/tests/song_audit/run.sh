#!/usr/bin/env bash
set -euo pipefail

: "${SONG_AUDIT_DATABASE_URL:?Set this to a disposable migrated database URL}"
cd "$(dirname "$0")"

for test in ./*.sql; do
  [[ "$test" == "./fixture.sql" ]] && continue
  printf 'Checking %s\n' "$test"
  psql --no-psqlrc --quiet --set=ON_ERROR_STOP=1 "$SONG_AUDIT_DATABASE_URL" \
    --file=fixture.sql --file="$test" --command='rollback' >/dev/null
done
