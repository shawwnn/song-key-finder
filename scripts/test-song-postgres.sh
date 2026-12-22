#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

image=postgres@sha256:1b1eb5b6a5814539681da4115da7c68dba070af277f94e0a771b05d3b2ff4b3a
name="songkeyfinder-review-$$-$(date +%s)"
tmp=$(mktemp -d)
started=false
cleanup() {
  if $started; then docker stop -t 2 "$name" >/dev/null 2>&1 || true; fi
  rm -rf "$tmp"
}
trap cleanup EXIT

docker run -d --rm --pull=never --network none --tmpfs /var/lib/postgresql/data:rw \
  --name "$name" -e POSTGRES_PASSWORD="$(openssl rand -hex 24)" "$image" > "$tmp/container"
started=true
sql() { docker exec -i "$name" psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
ready=false
for ((i=0; i<60; i++)); do
  if docker exec "$name" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then ready=true; break; fi
  sleep 1
done
if ! $ready; then echo 'PostgreSQL did not become ready'; exit 1; fi

if ! { cat supabase/tests/local_auth_bootstrap.sql; cat supabase/migrations/*.sql; } |
  sql > "$tmp/log" 2>&1; then
  tail -30 "$tmp/log"; exit 1
fi
echo 'All migrations applied to isolated PostgreSQL'
count=0
for file in supabase/tests/song_audit/*.sql; do
  [[ ${file##*/} == fixture.sql ]] && continue
  if ! { cat supabase/tests/song_audit/fixture.sql "$file"; printf '\nrollback;\n'; } |
    sql > "$tmp/log" 2>&1; then
    echo "Failed: $file"; tail -30 "$tmp/log"; exit 1
  fi
  count=$((count + 1))
done
echo "$count SQL checks passed"
bash scripts/test-song-postgres-saves.sh "$name"
bash scripts/test-song-postgres-merge.sh "$name"
