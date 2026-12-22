-- Exercise selection, merge and weekly attribution together.
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
insert into public.setlists(id, team_id, service_date, praise_leader_member_id)
  values (pg_temp.audit_id(42), pg_temp.audit_id(4), current_date - 1, pg_temp.audit_id(11));
insert into public.setlist_items(id, setlist_id, section, position, song_id, service_key,
  youtube_url, entered_by, song_leader_member_id, song_leader_source)
  values (pg_temp.audit_id(43), pg_temp.audit_id(42), 'praise', 1, pg_temp.audit_id(40), 'G',
    'https://youtu.be/abcdefghijk', pg_temp.audit_id(1), pg_temp.audit_id(14), 'manual');
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid; token text;
begin
  select concern_id into c from public.admin_read_song_duplicates(0);
  token := public.admin_song_duplicate_preview(c)->>'token';
  perform public.admin_merge_songs(c, pg_temp.audit_id(8), token);
  perform public.admin_correct_song_leader(pg_temp.audit_id(42), pg_temp.audit_id(43), pg_temp.audit_id(11), null);
end; $$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  if not exists (select 1 from public.read_setlist_song_history_with_leader(
      pg_temp.audit_id(6), pg_temp.audit_id(8), 10, 0)
      where item_id = pg_temp.audit_id(43) and song_leader = 'Singer A' and service_key = 'G')
    then raise exception 'Merged history lost its corrected leader or key'; end if;
  if exists (select 1 from public.search_setlist_songs(pg_temp.audit_id(6), 'Audit Song')
      where song_id = pg_temp.audit_id(40)) then raise exception 'Archived song still searchable'; end if;
end; $$;
reset role;
do $$ begin
  if not exists (select 1 from public.setlist_changes where setlist_item_id = pg_temp.audit_id(43)
      and changed_field = 'song_leader' and previous_value = pg_temp.audit_id(14)::text)
    then raise exception 'Correction lost the original leader'; end if;
  if not exists (select 1 from public.song_duplicate_audit where action = 'merged'
      and snapshot->'records'->'items' @> jsonb_build_array(jsonb_build_object(
        'id', pg_temp.audit_id(43), 'song_leader_member_id', pg_temp.audit_id(14))))
    then raise exception 'Merge snapshot lost the original leader'; end if;
end; $$;
