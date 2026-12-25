#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/song-postgres-session.sh
sql <<'SQL'
insert into public.songs(id, title)
  values ('00000000-0000-4000-8000-000000000041', 'Audit Song');
update public.setlists set service_date = private.active_setlist_service_date(now())
  where id = '00000000-0000-4000-8000-000000000007';
SQL
cat > "$tmp/merge.sql" <<'SQL'
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
select concern_id from public.admin_read_song_duplicates(0)
  where song_a='00000000-0000-4000-8000-000000000041'
     or song_b='00000000-0000-4000-8000-000000000041' \gset
select public.admin_song_duplicate_preview(:'concern_id'::uuid)->>'token' as token \gset
select public.admin_merge_songs(:'concern_id'::uuid,'00000000-0000-4000-8000-000000000008',:'token');
SQL
{ cat "$tmp/merge.sql"; printf 'select pg_sleep(4);\ncommit;\n'; } | session review-merge > "$tmp/merge.log" 2>&1 &
a=$!
wait_event review-merge PgSleep
cat > "$tmp/stale.sql" <<'SQL'
begin;
set local role service_role;
select public.save_shared_setlist_song(
  '00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000007','praise',2::smallint,
  '{"songId":"00000000-0000-4000-8000-000000000041","title":"Audit Song"}',
  null,null,null,null,false);
commit;
SQL
session review-stale < "$tmp/stale.sql" > "$tmp/stale.log" 2>&1 &
b=$!
wait_event review-stale Lock
wait "$a"
if wait "$b"; then echo 'Archived song was accepted'; exit 1; fi
grep -q 'Invalid song selection' "$tmp/stale.log"
sql -Atc "select (select count(*) from public.setlist_items where song_id='00000000-0000-4000-8000-000000000041'),
  (select count(*) from public.songs where id='00000000-0000-4000-8000-000000000041'
   and merged_into='00000000-0000-4000-8000-000000000008')" | grep -qx '0|1'
echo 'Concurrent merge and stale save passed'
