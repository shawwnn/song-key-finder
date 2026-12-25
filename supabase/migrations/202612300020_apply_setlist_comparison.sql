create function public.apply_setlist_comparison(
  p_user uuid, p_item uuid, p_entry uuid, p_expected jsonb, p_key text, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_entry public.analysis_queue_entries;
  v_item public.setlist_items;
  v_result jsonb;
begin
  if not private.can_edit_setlist_comparison(p_user, p_item) then
    raise exception using errcode = '42501', message = 'Setlist access denied';
  end if;
  select * into v_entry from public.analysis_queue_entries where id = p_entry
    and setlist_item_id = p_item and purpose = 'setlist' for update;
  if not found or v_entry.status <> 'complete' or v_entry.comparison_snapshot is null
    or v_entry.completed_at <= now() - interval '24 hours' then return '{"status":"conflict"}'::jsonb; end if;
  select * into v_item from public.setlist_items where id = p_item;
  if not found then return '{"status":"conflict"}'::jsonb; end if;
  perform private.lock_shared_song_setlist(p_user, v_item.setlist_id);
  select * into v_item from public.setlist_items where id = p_item for update;
  if not found or not private.can_edit_setlist_comparison(p_user, p_item) then
    raise exception using errcode = '42501', message = 'Setlist access denied';
  end if;
  if private.setlist_comparison_snapshot(p_item) is distinct from p_expected
    or v_item.youtube_url is distinct from v_entry.comparison_snapshot->>'url'
    or not private.setlist_comparison_key_valid(v_entry.result, p_key) then
    return '{"status":"conflict"}'::jsonb;
  end if;
  v_result := public.edit_shared_setlist_with_week_access(p_user, v_item.setlist_id, 'key',
    v_item.section, v_item.position, p_key, v_item.service_key, p_confirmed);
  if v_result->>'status' = 'saved' then
    update public.setlist_items set key_is_estimated = true where id = p_item;
  end if;
  return v_result;
end;
$$;
revoke all on function public.apply_setlist_comparison(uuid, uuid, uuid, jsonb, text, boolean)
  from public, anon, authenticated;
grant execute on function public.apply_setlist_comparison(uuid, uuid, uuid, jsonb, text, boolean) to service_role;
