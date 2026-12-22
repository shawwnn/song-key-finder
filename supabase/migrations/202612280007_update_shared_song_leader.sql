create function public.update_shared_song_leader(
  p_actor uuid, p_list uuid, p_item uuid, p_source text, p_leader uuid,
  p_expected_source text, p_expected_leader uuid, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_next uuid;
  v_warning jsonb;
begin
  perform private.lock_shared_song_setlist(p_actor, p_list);
  select * into v_item from public.setlist_items where id = p_item and setlist_id = p_list for update;
  if not found or v_item.song_leader_source is distinct from p_expected_source
    or v_item.song_leader_member_id is distinct from p_expected_leader then
    return jsonb_build_object('status', 'conflict');
  end if;
  if p_source is null or p_source not in ('suggested', 'manual')
    or (p_source = 'suggested' and p_leader is not null) then raise exception 'Invalid leader'; end if;
  v_next := case when p_source = 'suggested' then private.section_song_leader(p_list, v_item.section)
    else p_leader end;
  if (v_item.song_leader_source, v_item.song_leader_member_id) is not distinct from (p_source, v_next) then
    return jsonb_build_object('status', 'unchanged');
  end if;
  v_warning := private.shared_song_warning(p_list, v_item.section, v_item.position, array['song_leader'], p_confirmed);
  if v_warning is not null then return v_warning; end if;
  perform private.apply_slot_song_leader(p_item, p_source, p_leader);
  perform private.record_shared_song_change(p_actor, p_list, p_item, v_item.section, v_item.position, 'song_leader',
    coalesce(v_item.song_leader_source, 'legacy') || ':' || coalesce(v_item.song_leader_member_id::text, ''),
    p_source || ':' || coalesce(v_next::text, ''));
  return jsonb_build_object('status', 'saved');
end;
$$;
revoke all on function public.update_shared_song_leader(uuid, uuid, uuid, text, uuid, text, uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.update_shared_song_leader(uuid, uuid, uuid, text, uuid, text, uuid, boolean)
  to service_role;
