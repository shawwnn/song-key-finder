create function private.check_occupied_setlist_slot(
  p_item public.setlist_items, p_song uuid, p_title text, p_key text,
  p_url text, p_artist text, p_version uuid
) returns void language plpgsql set search_path = '' as $$
declare
  v_title text;
  v_version uuid;
begin
  select title into v_title from public.songs where id = p_item.song_id;
  if (p_song is not null and p_song <> p_item.song_id)
    or (p_song is null and private.song_title_key(p_title) is distinct from private.song_title_key(v_title)) then
    raise exception 'SETLIST_SLOT_OCCUPIED';
  end if;
  v_version := p_version;
  if v_version is null and (p_key is not null or p_url is not null or p_artist is not null) then
    v_version := private.ensure_song_version(p_item.song_id, p_key, p_url, p_artist);
  end if;
  if v_version is not null and v_version is distinct from p_item.song_version_id then
    raise exception 'SETLIST_SLOT_OCCUPIED';
  end if;
end;
$$;

revoke all on function private.check_occupied_setlist_slot(
  public.setlist_items, uuid, text, text, text, text, uuid
) from public, anon, authenticated;
