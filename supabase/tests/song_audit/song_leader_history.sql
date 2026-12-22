update public.setlists set service_date = current_date - 1, praise_leader_member_id = pg_temp.audit_id(11)
  where id = pg_temp.audit_id(6);
insert into public.setlist_roster_members(id, team_id, display_name)
  values (pg_temp.audit_id(14), pg_temp.audit_id(4), 'Singer C');
update public.setlist_items set song_leader_member_id = pg_temp.audit_id(14), song_leader_source = 'manual'
  where id = pg_temp.audit_id(9);
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  if not exists (select 1 from public.read_setlist_song_history_with_leader(
      pg_temp.audit_id(6), pg_temp.audit_id(8), 10, 0) where song_leader = 'Singer C' and section_leader = 'Singer A')
    then raise exception 'Assigned leader missing'; end if;
  begin
    perform public.read_setlist_song_history_with_leader(pg_temp.audit_id(7), pg_temp.audit_id(8), 10, 0);
    raise exception 'Cross-team history allowed';
  exception when insufficient_privilege then null;
  end;
  if exists (select 1 from public.read_setlist_song_leaders(pg_temp.audit_id(6))
      where display_name = 'Singer B') then raise exception 'Other roster exposed'; end if;
end; $$;
reset role;
