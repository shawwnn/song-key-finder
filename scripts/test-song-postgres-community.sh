#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/song-postgres-session.sh
{ cat supabase/tests/community_fixture.sql; printf '\ncommit;\n'; } | sql > "$tmp/fixture.log" 2>&1
cat > "$tmp/confirm.sql" <<'SQL'
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'reviewer', true);
select public.confirm_community_key('c0000000-0000-4000-8000-000000000005', null);
SQL
{ cat "$tmp/confirm.sql"; printf 'select pg_sleep(4);\ncommit;\n'; } |
  session community-first -v reviewer=c0000000-0000-4000-8000-000000000002 > "$tmp/first.log" 2>&1 &
a=$!
wait_event community-first PgSleep
{ cat "$tmp/confirm.sql"; printf 'commit;\n'; } |
  session community-duplicate -v reviewer=c0000000-0000-4000-8000-000000000002 > "$tmp/duplicate.log" 2>&1 &
b=$!
wait_event community-duplicate Lock
{ cat "$tmp/confirm.sql"; printf 'commit;\n'; } |
  session community-second -v reviewer=c0000000-0000-4000-8000-000000000003 > "$tmp/second.log" 2>&1 &
c=$!
wait_event community-second Lock
wait "$a"; wait "$b"; wait "$c"
sql -Atc 'select count(*) from private.community_confirmations' | grep -qx 2
echo 'Concurrent community confirmations and duplicate prevention passed'
