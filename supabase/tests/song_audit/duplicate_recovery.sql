insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid; a uuid; r uuid; token text;
begin
  select concern_id into c from public.admin_read_song_duplicates(0);
  token := public.admin_song_duplicate_preview(c)->>'token';
  perform public.admin_merge_songs(c, pg_temp.audit_id(8), token);
  select audit_id into a from public.admin_read_song_audit(0) where action = 'merged';
  if public.admin_read_song_audit_entry(a)->'records' is null then raise exception 'Missing snapshot'; end if;
  r := public.admin_request_song_recovery(a, 'Review source');
  if r <> public.admin_request_song_recovery(a, null) then raise exception 'Request not idempotent'; end if;
  if not exists (select 1 from public.admin_read_song_audit(0) where audit_id = a and recovery_requested) then
    raise exception 'Recovery flag missing';
  end if;
end;
$$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  begin
    perform public.admin_read_song_audit(0);
    raise exception 'Member accessed audit';
  exception when insufficient_privilege then null;
  end;
end; $$;
reset role;
