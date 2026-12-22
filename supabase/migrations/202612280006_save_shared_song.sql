create function public.save_shared_setlist_song(
  p_actor uuid, p_list uuid, p_section text, p_position smallint, p_selection jsonb,
  p_expected_item uuid, p_expected_version uuid, p_source text, p_leader uuid, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_version public.song_versions;
  v_fields text[] := array[]::text[];
  v_warning jsonb;
begin
  perform private.lock_shared_song_setlist(p_actor, p_list);
  if p_section is null or p_section not in ('praise', 'worship') or p_position is null or p_position not in (1, 2)
    or (p_source is not null and p_source not in ('suggested', 'manual'))
    or (p_source is distinct from 'manual' and p_leader is not null) then raise exception 'Invalid slot'; end if;
  select * into v_item from public.setlist_items
    where setlist_id = p_list and section = p_section and position = p_position;
  if v_item.id is distinct from p_expected_item or v_item.song_version_id is distinct from p_expected_version then
    return jsonb_build_object('status', 'conflict');
  end if;
  if v_item.id is not null and p_source is not null then raise exception 'Edit the leader separately'; end if;
  begin
    v_version := private.resolve_shared_song_version(p_selection);
    if v_item.song_version_id = v_version.id then return jsonb_build_object('status', 'unchanged'); end if;
    v_fields := array_append(v_fields, 'song');
    if v_item.service_key is distinct from v_version.service_key then v_fields := array_append(v_fields, 'key'); end if;
    if v_item.youtube_url is distinct from v_version.youtube_url then
      v_fields := array_append(v_fields, 'youtube_url');
    end if;
    if p_source = 'manual' then v_fields := array_append(v_fields, 'song_leader'); end if;
    v_warning := private.shared_song_warning(p_list, p_section, p_position, v_fields, p_confirmed);
    -- Roll back any new catalog rows when confirmation is needed.
    if v_warning is not null then raise exception using errcode = 'PZ001', message = 'Confirmation required'; end if;
    perform private.apply_shared_song_version(p_actor, p_list, p_section, p_position,
      v_item, v_version, p_source, p_leader);
  exception when sqlstate 'PZ001' then
    return v_warning;
  end;
  return jsonb_build_object('status', 'saved');
end;
$$;
revoke all on function public.save_shared_setlist_song(
  uuid, uuid, text, smallint, jsonb, uuid, uuid, text, uuid, boolean
) from public, anon, authenticated;
grant execute on function public.save_shared_setlist_song(
  uuid, uuid, text, smallint, jsonb, uuid, uuid, text, uuid, boolean
) to service_role;
