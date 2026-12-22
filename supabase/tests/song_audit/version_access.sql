-- Requires fixture.sql in the same disposable transaction.
insert into public.song_versions(id, song_id, service_key) values
  (pg_temp.audit_id(30), pg_temp.audit_id(8), 'G'),
  (pg_temp.audit_id(31), pg_temp.audit_id(8), 'A');
update public.setlist_items set song_version_id = pg_temp.audit_id(30) where id = pg_temp.audit_id(9);
update public.setlist_items set song_version_id = pg_temp.audit_id(31) where id = pg_temp.audit_id(10);

set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
begin
  if (select count(*) from public.song_versions
      where id in (pg_temp.audit_id(30), pg_temp.audit_id(31))) <> 1 then
    raise exception 'Member version visibility is incorrect';
  end if;
  begin
    insert into public.song_versions(song_id) values (pg_temp.audit_id(8));
    raise exception 'Direct version insert was allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
begin
  if (select count(*) from public.song_versions
      where id in (pg_temp.audit_id(30), pg_temp.audit_id(31))) <> 2 then
    raise exception 'Admin read failed';
  end if;
end;
$$;
reset role;
