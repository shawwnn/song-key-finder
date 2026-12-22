-- Requires fixture.sql in the same disposable transaction.
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);

insert into public.saved_songs(id, user_id, song_title, key_tonic, mode)
  values (pg_temp.audit_id(20), pg_temp.audit_id(1), 'Personal', 'G', 'Major');

do $$
declare
  n integer;
begin
  update public.saved_songs set song_title = 'Edited' where id = pg_temp.audit_id(20);
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Owner update failed'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
  update public.saved_songs set song_title = 'Bypass' where id = pg_temp.audit_id(20);
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'Direct admin update was allowed'; end if;
  delete from public.saved_songs where id = pg_temp.audit_id(20);
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'Direct admin delete was allowed'; end if;
  begin
    insert into public.saved_songs(user_id, song_title, key_tonic, mode)
      values (pg_temp.audit_id(1), 'Bypass', 'G', 'Major');
    raise exception 'Direct admin insert was allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
delete from public.saved_songs where id = pg_temp.audit_id(20);
reset role;
