select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
set local role authenticated;
do $$
begin
  perform * from public.search_setlist_songs(pg_temp.audit_id(6), 'Audit');
  begin
    perform * from public.search_setlist_songs(pg_temp.audit_id(7), 'Audit');
    raise exception 'Cross-team read unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
set local role service_role;
do $$
begin
  if not exists (select 1 from public.search_setlist_songs(pg_temp.audit_id(7), 'Audit')) then
    raise exception 'Server read failed';
  end if;
end;
$$;
reset role;
