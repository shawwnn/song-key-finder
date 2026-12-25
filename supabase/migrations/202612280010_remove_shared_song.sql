create function public.remove_shared_song_slot(
  p_actor uuid, p_list uuid, p_item uuid, p_version uuid, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_title text;
  v_warning jsonb;
  v_fields text[] := array['song'];
begin
  perform private.lock_shared_song_setlist(p_actor, p_list);
  select * into v_item from public.setlist_items where id = p_item and setlist_id = p_list for update;
  if not found or v_item.song_version_id is distinct from p_version then
    return jsonb_build_object('status', 'conflict');
  end if;
  if v_item.service_key is not null then v_fields := array_append(v_fields, 'key'); end if;
  if v_item.youtube_url is not null then v_fields := array_append(v_fields, 'youtube_url'); end if;
  if v_item.song_leader_source is not null then v_fields := array_append(v_fields, 'song_leader'); end if;
  v_warning := private.shared_song_warning(p_list, v_item.section, v_item.position, v_fields, p_confirmed);
  if v_warning is not null then return v_warning; end if;
  select title into v_title from public.songs where id = v_item.song_id;
  perform private.record_shared_song_change(p_actor, p_list, p_item, v_item.section, v_item.position,
    'song', v_title, null);
  perform private.record_shared_song_change(p_actor, p_list, p_item, v_item.section, v_item.position,
    'key', v_item.service_key, null);
  perform private.record_shared_song_change(p_actor, p_list, p_item, v_item.section, v_item.position,
    'youtube_url', v_item.youtube_url, null);
  if v_item.song_leader_source is not null then
    perform private.record_shared_song_change(p_actor, p_list, p_item, v_item.section, v_item.position,
      'song_leader', v_item.song_leader_source || ':' || coalesce(v_item.song_leader_member_id::text, ''), null);
  end if;
  delete from public.setlist_items where id = p_item;
  return jsonb_build_object('status', 'saved');
end;
$$;
revoke all on function public.remove_shared_song_slot(uuid, uuid, uuid, uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.remove_shared_song_slot(uuid, uuid, uuid, uuid, boolean) to service_role;
