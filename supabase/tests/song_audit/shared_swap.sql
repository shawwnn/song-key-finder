update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
do $$
declare v_item public.setlist_items; v_expected jsonb; v_result jsonb;
begin
  select * into v_item from public.setlist_items where id = pg_temp.audit_id(9);
  v_expected := jsonb_build_array(jsonb_build_object('id', v_item.id, 'versionId', v_item.song_version_id), null);
  v_result := public.swap_shared_song_slots(pg_temp.audit_id(1), pg_temp.audit_id(6), 'praise', v_expected, false);
  if v_result->>'status' <> 'saved' then raise exception 'Swap failed'; end if;
  if not exists (select 1 from public.setlist_items where id = v_item.id and position = 2
    and song_leader_member_id is not distinct from v_item.song_leader_member_id) then
    raise exception 'Slot identity or leader lost';
  end if;
  v_result := public.swap_shared_song_slots(pg_temp.audit_id(1), pg_temp.audit_id(6), 'praise', v_expected, false);
  if v_result->>'status' <> 'conflict' then raise exception 'Stale swap accepted'; end if;
end;
$$;
