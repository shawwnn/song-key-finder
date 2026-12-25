create function public.save_setlist_song(
  p_setlist uuid, p_section text, p_position smallint, p_song uuid, p_title text,
  p_key text, p_url text, p_artist text, p_version uuid, p_create_new boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_song uuid;
  v_version uuid;
  v_id uuid;
begin
  perform private.lock_editable_setlist(p_setlist);
  if p_section is null or p_section not in ('praise', 'worship')
    or p_position is null or p_position not in (1, 2) then
    raise exception 'Invalid setlist slot';
  end if;
  if p_version is not null and (p_song is null or p_key is not null or p_url is not null or p_artist is not null) then
    raise exception 'Select a version or provide new details';
  end if;
  select * into v_item from public.setlist_items
    where setlist_id = p_setlist and section = p_section and position = p_position;
  if found then
    perform private.check_occupied_setlist_slot(v_item, p_song, p_title, p_key, p_url, p_artist, p_version);
    v_song := v_item.song_id;
    v_id := v_item.id;
  else
    v_song := private.resolve_setlist_song(p_song, p_title, p_create_new);
    v_version := coalesce(p_version, private.ensure_song_version(v_song, p_key, p_url, p_artist));
    insert into public.setlist_items(setlist_id, section, position, song_id, song_version_id, entered_by)
      values (p_setlist, p_section, p_position, v_song, v_version, auth.uid())
      returning id into v_id;
  end if;
  insert into public.team_repertoire(team_id, song_id, added_by)
    select team_id, v_song, auth.uid() from public.setlists where id = p_setlist
    on conflict do nothing;
  return v_id;
end;
$$;

revoke all on function public.save_setlist_song(uuid, text, smallint, uuid, text, text, text, text, uuid, boolean)
  from public, anon;
grant execute on function public.save_setlist_song(uuid, text, smallint, uuid, text, text, text, text, uuid, boolean)
  to authenticated;
