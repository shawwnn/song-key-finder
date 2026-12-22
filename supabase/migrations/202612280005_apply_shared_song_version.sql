create function private.apply_shared_song_version(
  p_actor uuid, p_list uuid, p_section text, p_position smallint, p_item public.setlist_items,
  p_version public.song_versions, p_source text, p_leader uuid
) returns uuid language plpgsql set search_path = '' as $$
declare
  v_item uuid := p_item.id;
  v_old text;
  v_new text;
begin
  if p_item.id is null then
    insert into public.setlist_items(setlist_id, section, position, song_id, song_version_id, entered_by)
      values (p_list, p_section, p_position, p_version.song_id, p_version.id, p_actor) returning id into v_item;
    if p_source is not null then perform private.apply_slot_song_leader(v_item, p_source, p_leader); end if;
  else
    update public.setlist_items set song_id = p_version.song_id, song_version_id = p_version.id where id = v_item;
  end if;
  select title into v_old from public.songs where id = p_item.song_id;
  select title into v_new from public.songs where id = p_version.song_id;
  if v_old is not null and v_old = v_new then
    v_old := v_old || ' [' || coalesce(p_item.song_version_id, p_item.song_id)::text || ']';
    v_new := v_new || ' [' || p_version.id::text || ']';
  end if;
  perform private.record_shared_song_change(p_actor, p_list, v_item, p_section, p_position, 'song', v_old, v_new);
  perform private.record_shared_song_change(p_actor, p_list, v_item, p_section, p_position,
    'key', p_item.service_key, p_version.service_key);
  perform private.record_shared_song_change(p_actor, p_list, v_item, p_section, p_position,
    'youtube_url', p_item.youtube_url, p_version.youtube_url);
  if p_item.id is null and p_source = 'manual' then
    perform private.record_shared_song_change(p_actor, p_list, v_item, p_section, p_position,
      'song_leader', null, p_leader::text);
  end if;
  insert into public.team_repertoire(team_id, song_id, added_by)
    select team_id, p_version.song_id, p_actor from public.setlists where id = p_list on conflict do nothing;
  return v_item;
end;
$$;
revoke all on function private.apply_shared_song_version(
  uuid, uuid, text, smallint, public.setlist_items, public.song_versions, text, uuid
) from public, anon, authenticated;
