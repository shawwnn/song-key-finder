update public.setlists set service_date = private.active_setlist_service_date(now()) where id = pg_temp.audit_id(6);
do $$
declare v_item public.setlist_items; v_result jsonb;
begin
  select * into v_item from public.setlist_items where id = pg_temp.audit_id(9);
  v_result := public.update_shared_song_leader(pg_temp.audit_id(1), pg_temp.audit_id(6), v_item.id,
    'manual', pg_temp.audit_id(11), v_item.song_leader_source, v_item.song_leader_member_id, false);
  if v_result->>'status' <> 'saved' then raise exception 'Leader save failed'; end if;
  v_result := public.update_shared_song_leader(pg_temp.audit_id(1), pg_temp.audit_id(6), v_item.id,
    'manual', null, v_item.song_leader_source, v_item.song_leader_member_id, false);
  if v_result->>'status' <> 'conflict' then raise exception 'Stale leader save accepted'; end if;
  if not exists (select 1 from public.setlist_changes where setlist_item_id = v_item.id
    and changed_field = 'song_leader') then raise exception 'Leader audit missing'; end if;
end;
$$;
