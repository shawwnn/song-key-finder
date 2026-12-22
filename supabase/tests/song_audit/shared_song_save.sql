update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
do $$
declare v_result jsonb; v_selection jsonb := '{"title":"Shared New Song","key":"G","createNew":true}';
begin
  v_result := public.save_shared_setlist_song(pg_temp.audit_id(1), pg_temp.audit_id(6), 'worship', 1::smallint,
    v_selection, null, null, 'manual', pg_temp.audit_id(11), false);
  if v_result->>'status' <> 'saved' then raise exception 'Shared save failed'; end if;
  v_result := public.save_shared_setlist_song(pg_temp.audit_id(1), pg_temp.audit_id(6), 'worship', 1::smallint,
    v_selection, null, null, null, null, false);
  if v_result->>'status' <> 'conflict' then raise exception 'Stale save was accepted'; end if;
  begin
    perform public.save_shared_setlist_song(pg_temp.audit_id(1), pg_temp.audit_id(6), 'worship', 2::smallint,
      jsonb_build_object('songId', pg_temp.audit_id(8), 'title', 'Audit Song'), null, null, null, null, false);
    perform public.save_shared_setlist_song(pg_temp.audit_id(1), pg_temp.audit_id(6), 'praise', 2::smallint,
      jsonb_build_object('songId', pg_temp.audit_id(8), 'title', 'Audit Song'), null, null, null, null, false);
    raise exception 'Duplicate accepted';
  exception when unique_violation then null;
  end;
end;
$$;
