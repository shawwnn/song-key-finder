update public.setlist_roster_members set auth_user_id = pg_temp.audit_id(1) where id = pg_temp.audit_id(11);
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
update public.setlists set praise_leader_member_id = pg_temp.audit_id(11) where id = pg_temp.audit_id(6);
update public.setlist_items set song_leader_member_id = pg_temp.audit_id(14), song_leader_source = 'manual'
  where id = pg_temp.audit_id(9);
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Legacy'), (pg_temp.audit_id(41), 'Cleared');
insert into public.setlists(id, team_id, service_date, praise_leader_member_id)
  values (pg_temp.audit_id(42), pg_temp.audit_id(4), current_date - 1, pg_temp.audit_id(11));
insert into public.setlist_items(setlist_id, section, position, song_id, entered_by, song_leader_source)
  values (pg_temp.audit_id(42), 'praise', 1, pg_temp.audit_id(40), pg_temp.audit_id(1), 'suggested'),
    (pg_temp.audit_id(42), 'praise', 2, pg_temp.audit_id(41), pg_temp.audit_id(1), 'manual');
update public.setlist_items set song_leader_member_id = null, song_leader_source = null
  where setlist_id = pg_temp.audit_id(42) and song_id = pg_temp.audit_id(40);
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  if exists (select 1 from public.admin_read_personal_song_recency(pg_temp.audit_id(11))
      where song_id in (pg_temp.audit_id(8), pg_temp.audit_id(41)))
    then raise exception 'Section leader counted for another or cleared slot'; end if;
  if not exists (select 1 from public.admin_read_personal_song_recency(pg_temp.audit_id(11))
      where song_id = pg_temp.audit_id(40)) then raise exception 'Legacy recency lost'; end if;
  if exists (select 1 from public.admin_read_personal_song_recency(pg_temp.audit_id(14)))
    then raise exception 'Other singer history exposed'; end if;
end; $$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$ begin
  if not exists (select 1 from public.admin_read_personal_song_recency(pg_temp.audit_id(14))
      where song_id = pg_temp.audit_id(8)) then raise exception 'Assigned singer missing'; end if;
end; $$;
reset role;
