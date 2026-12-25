#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/song-postgres-session.sh
[[ $(sql -Atc 'select (select count(*) from public.songs) + (select count(*) from auth.users)') == 0 ]]
{ cat supabase/tests/song_audit/fixture.sql; cat <<'SQL'
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Second Song');
update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
commit;
SQL
} | sql > "$tmp/fixture.log" 2>&1
cat > "$tmp/save.sql" <<'SQL'
begin;
set local role service_role;
select public.save_shared_setlist_song(
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000006','praise',2::smallint,
  '{"songId":"00000000-0000-4000-8000-000000000040","title":"Second Song"}',
  null,null,'manual','00000000-0000-4000-8000-000000000011',false);
SQL
{ cat "$tmp/save.sql"; printf 'select pg_sleep(4);\ncommit;\n'; } | session review-save-a > "$tmp/a.log" 2>&1 &
a=$!
wait_event review-save-a PgSleep
{ cat "$tmp/save.sql"; printf 'commit;\n'; } | session review-save-b > "$tmp/b.log" 2>&1 &
b=$!
wait_event review-save-b Lock
wait "$a"; wait "$b"
grep -q '"status": "saved"' "$tmp/a.log"
grep -q '"status": "conflict"' "$tmp/b.log"
sql -Atc "select count(*) from public.setlist_items where setlist_id='00000000-0000-4000-8000-000000000006' \
  and section='praise' and position=2 and song_leader_member_id='00000000-0000-4000-8000-000000000011'" | grep -qx 1
echo 'Concurrent same-slot saves and stale conflict passed'
