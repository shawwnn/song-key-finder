insert into public.setlists(id, team_id, service_date, praise_leader_member_id)
  values (pg_temp.audit_id(42), pg_temp.audit_id(4), current_date - 1, pg_temp.audit_id(11));
insert into public.setlist_items(id, setlist_id, section, position, song_id, service_key, entered_by)
  values (pg_temp.audit_id(43), pg_temp.audit_id(42), 'praise', 1, pg_temp.audit_id(8), 'G', pg_temp.audit_id(1));
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
begin
  if (select count(*) from public.read_setlist_song_history(pg_temp.audit_id(6), pg_temp.audit_id(8), 10, 0)) <> 2
    then raise exception 'Team history missing'; end if;
  if not exists (select 1 from public.read_setlist_song_history(pg_temp.audit_id(6), pg_temp.audit_id(8), 10, 1)
      where section_leader = 'Singer A' and service_key = 'G') then raise exception 'History page missing'; end if;
  if not exists (select 1 from public.read_setlist_song_previews(pg_temp.audit_id(6), array[pg_temp.audit_id(8)])
      where item_id = pg_temp.audit_id(9)) then raise exception 'Latest preview missing'; end if;
  begin
    perform public.read_setlist_song_history(pg_temp.audit_id(7), pg_temp.audit_id(8), 10, 0);
    raise exception 'Cross-team history allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
