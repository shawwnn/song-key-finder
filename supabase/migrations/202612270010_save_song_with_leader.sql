create function public.save_setlist_song_with_leader(
  p_setlist uuid, p_section text, p_position smallint, p_song uuid, p_title text,
  p_key text, p_url text, p_artist text, p_version uuid, p_create_new boolean,
  p_source text, p_leader uuid
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_exists boolean; v_item uuid;
begin
  perform private.lock_editable_setlist(p_setlist);
  if p_source is null or p_source not in ('suggested', 'manual')
    or (p_source = 'suggested' and p_leader is not null) then raise exception 'Invalid leader selection'; end if;
  select exists(select 1 from public.setlist_items where setlist_id = p_setlist
    and section = p_section and position = p_position) into v_exists;
  v_item := public.save_setlist_song(p_setlist, p_section, p_position, p_song, p_title,
    p_key, p_url, p_artist, p_version, p_create_new);
  if not v_exists then perform private.apply_slot_song_leader(v_item, p_source, p_leader); end if;
  return v_item;
end;
$$;
revoke all on function public.save_setlist_song_with_leader(
  uuid, text, smallint, uuid, text, text, text, text, uuid, boolean, text, uuid
) from public, anon;
grant execute on function public.save_setlist_song_with_leader(
  uuid, text, smallint, uuid, text, text, text, text, uuid, boolean, text, uuid
) to authenticated;
