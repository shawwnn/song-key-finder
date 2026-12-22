update public.setlist_items set song_leader_source = null where id = pg_temp.audit_id(9);
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
update public.setlists set praise_leader_member_id = pg_temp.audit_id(11) where id = pg_temp.audit_id(6);
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Second Song');
insert into public.setlist_items(setlist_id, section, position, song_id, entered_by)
  values (pg_temp.audit_id(6), 'praise', 2, pg_temp.audit_id(40), pg_temp.audit_id(1));
update public.setlists set praise_leader_member_id = pg_temp.audit_id(14) where id = pg_temp.audit_id(6);
do $$ begin
  if not exists (select 1 from public.setlist_items where setlist_id = pg_temp.audit_id(6)
      and section = 'praise' and position = 2 and song_leader_source = 'suggested'
      and song_leader_member_id = pg_temp.audit_id(14)) then raise exception 'Suggestion not refreshed'; end if;
  if exists (select 1 from public.setlist_items where id = pg_temp.audit_id(9)
      and song_leader_source is not null) then raise exception 'Legacy assignment inferred'; end if;
end; $$;
