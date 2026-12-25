update public.setlists set service_date = current_date - 1 where id = pg_temp.audit_id(6);
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  begin
    perform public.admin_read_song_leader_slots(0);
    raise exception 'Member read global history';
  exception when insufficient_privilege then null;
  end;
end; $$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$ begin
  if not exists (select 1 from public.admin_read_song_leader_slots(0)
      where item_id = pg_temp.audit_id(9) and slot_position = 1)
    then raise exception 'Admin past slot missing'; end if;
end; $$;
reset role;
