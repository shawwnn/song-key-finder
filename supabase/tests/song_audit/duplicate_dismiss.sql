insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit  Song');
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
begin
  begin
    perform public.admin_song_duplicate_count();
    raise exception 'Member accessed admin count';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid;
begin
  select concern_id into c from public.admin_read_song_duplicates(0) where song_b = pg_temp.audit_id(40);
  if c is null then raise exception 'Concern missing'; end if;
  perform public.admin_song_duplicate_preview(c);
  if public.admin_song_duplicate_count() < 1 then raise exception 'Reading cleared concern'; end if;
  perform public.admin_dismiss_song_duplicate(c);
  if public.admin_song_duplicate_count() <> 0 then raise exception 'Dismissal did not clear concern'; end if;
end;
$$;
reset role;
insert into public.song_versions(song_id, service_key) values (pg_temp.audit_id(40), 'G');
do $$
begin
  if not exists (select 1 from public.song_duplicate_concerns where song_b = pg_temp.audit_id(40)
      and status = 'pending') then raise exception 'Changed identity did not reopen concern'; end if;
  if not exists (select 1 from public.song_duplicate_audit where action = 'dismissed') then
    raise exception 'Dismissal audit missing'; end if;
end;
$$;
