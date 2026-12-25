update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
do $$
declare r jsonb; v_version uuid;
begin
  select song_version_id into v_version from public.setlist_items where id = pg_temp.audit_id(9);
  r := public.remove_shared_song_slot(pg_temp.audit_id(1), pg_temp.audit_id(6), pg_temp.audit_id(9), null, false);
  if v_version is not null and r->>'status' <> 'conflict' then raise exception 'Stale removal accepted'; end if;
  r := public.remove_shared_song_slot(pg_temp.audit_id(1), pg_temp.audit_id(6), pg_temp.audit_id(9), v_version, false);
  if r->>'status' <> 'saved' then raise exception 'Removal failed'; end if;
  if exists (select 1 from public.setlist_items where id = pg_temp.audit_id(9)) then
    raise exception 'Slot remains after removal';
  end if;
  if not exists (select 1 from public.setlist_changes where setlist_id = pg_temp.audit_id(6)
    and changed_field = 'song' and previous_value = 'Audit Song' and next_value is null) then
    raise exception 'Removal audit missing';
  end if;
end;
$$;
