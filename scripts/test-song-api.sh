#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
pg_image=postgres@sha256:1b1eb5b6a5814539681da4115da7c68dba070af277f94e0a771b05d3b2ff4b3a
auth_image=public.ecr.aws/supabase/gotrue@sha256:85c8323c05854ba911a8b2968c513e7e1b4cf7ebf75a30124ae923e7127cf01f
rest_image=public.ecr.aws/supabase/postgrest@sha256:ffef8afee67c1496cf617f21720073295ea5cf8809e8b9b9c1adbb58853f68fe
for image in "$pg_image" "$auth_image" "$rest_image"; do
  docker image inspect "$image" >/dev/null || { echo "Missing cached image: $image"; exit 1; }
done
suffix="$$-$(date +%s)"
net="song-api-review-$suffix"
db="song-api-db-$suffix"
auth="song-api-auth-$suffix"
rest="song-api-rest-$suffix"
password=$(openssl rand -hex 24)
jwt=$(openssl rand -hex 32)
export SONG_JWT_SECRET="$jwt"
db_started=false; auth_started=false; rest_started=false; net_started=false
tmp=$(mktemp -d)
cleanup() {
  if $rest_started; then docker rm -f "$rest" >/dev/null 2>&1 || true; fi
  if $auth_started; then docker rm -f "$auth" >/dev/null 2>&1 || true; fi
  if $db_started; then docker rm -f "$db" >/dev/null 2>&1 || true; fi
  if $net_started; then docker network rm "$net" >/dev/null 2>&1 || true; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
source scripts/song-api-services.sh
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 "$net" >/dev/null
net_started=true
start_database
docker exec -i "$db" psql -U postgres -X -q -v ON_ERROR_STOP=1 -v pw="$password" \
  < supabase/tests/song_api/bootstrap.sql >/dev/null
start_auth
if ! cat supabase/migrations/*.sql | docker exec -i "$db" psql -U postgres -X -q -v ON_ERROR_STOP=1 \
  > "$tmp/migrations.log" 2>&1; then
  echo 'Migration failed'; tail -20 "$tmp/migrations.log"; exit 1
fi
{ cat supabase/tests/song_audit/fixture.sql supabase/tests/song_api/fixture.sql; } |
  docker exec -i "$db" psql -U postgres -X -q -v ON_ERROR_STOP=1 >/dev/null
start_rest
python3 -E -B supabase/tests/song_api/check_access.py
python3 -E -B supabase/tests/song_api/check_workflow.py
