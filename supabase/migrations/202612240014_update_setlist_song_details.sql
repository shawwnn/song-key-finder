create function public.update_setlist_song_details(
  p_setlist uuid, p_section text, p_position smallint, p_key text, p_url text, p_set_key boolean, p_set_url boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  perform private.lock_editable_setlist(p_setlist);
  if p_set_key is null or p_set_url is null or not (p_set_key or p_set_url) then
    raise exception 'No details supplied';
  end if;
  update public.setlist_items set
    service_key = case when p_set_key then p_key else service_key end,
    youtube_url = case when p_set_url then p_url else youtube_url end
    where setlist_id = p_setlist and section = p_section and position = p_position
    returning id into v_id;
  if not found then raise exception 'Setlist item not found'; end if;
  return v_id;
end;
$$;

revoke all on function public.update_setlist_song_details(uuid, text, smallint, text, text, boolean, boolean)
  from public, anon;
grant execute on function public.update_setlist_song_details(uuid, text, smallint, text, text, boolean, boolean)
  to authenticated;
