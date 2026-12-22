-- Requires fixture.sql in the same disposable transaction.
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);

do $$
declare
  v_first jsonb;
  v_replay jsonb;
begin
  v_first := public.admin_create_saved_song(
    pg_temp.audit_id(21), pg_temp.audit_id(22), pg_temp.audit_id(1),
    'create', 'Audit', null, 'G', 'Major', null, pg_temp.audit_id(23)
  );
  v_replay := public.admin_create_saved_song(
    pg_temp.audit_id(21), pg_temp.audit_id(22), pg_temp.audit_id(1),
    'create', 'Audit', null, 'G', 'Major', null, pg_temp.audit_id(23)
  );
  if v_first is distinct from v_replay then raise exception 'Create replay differs'; end if;
  v_first := public.admin_update_saved_song(
    pg_temp.audit_id(24), pg_temp.audit_id(22), 'update', 'Edited', null, 'A', 'Major', null
  );
  v_replay := public.admin_update_saved_song(
    pg_temp.audit_id(24), pg_temp.audit_id(22), 'update', 'Edited', null, 'A', 'Major', null
  );
  if v_first is distinct from v_replay then raise exception 'Update replay differs'; end if;
  perform public.admin_delete_saved_song(pg_temp.audit_id(25), pg_temp.audit_id(22), 'delete');
end;
$$;

reset role;
do $$
begin
  if (select count(*) from public.admin_saved_song_operations where saved_song_id = pg_temp.audit_id(22)) <> 3 then
    raise exception 'Expected three audit operations';
  end if;
  if exists (select 1 from public.saved_songs where id = pg_temp.audit_id(22)) then
    raise exception 'Delete failed';
  end if;
end;
$$;
