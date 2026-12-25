-- Legacy implementation checks run as the database owner with a simulated actor.
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Second Song');
update public.setlists set praise_leader_member_id = pg_temp.audit_id(11) where id = pg_temp.audit_id(6);
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
declare item uuid;
begin
  item := public.save_setlist_song_with_leader(pg_temp.audit_id(6), 'praise', 2::smallint,
    pg_temp.audit_id(40), null, null, null, null, null, false, 'manual', null);
  perform public.save_setlist_song_with_leader(pg_temp.audit_id(6), 'praise', 2::smallint,
    pg_temp.audit_id(40), null, null, null, null, null, false, 'manual', pg_temp.audit_id(11));
  if item is null then raise exception 'Slot missing'; end if;
end; $$;
update public.setlists set praise_leader_member_id = pg_temp.audit_id(14) where id = pg_temp.audit_id(6);
do $$ begin
  if not exists (select 1 from public.setlist_items where setlist_id = pg_temp.audit_id(6)
      and section = 'praise' and position = 2 and song_leader_source = 'manual' and song_leader_member_id is null)
    then raise exception 'Manual clear overwritten'; end if;
end; $$;
