create function private.apply_slot_song_leader(p_item uuid, p_source text, p_member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_item public.setlist_items;
begin
  if p_source is null or p_source not in ('suggested', 'manual') then raise exception 'Invalid leader source'; end if;
  if p_source = 'suggested' and p_member is not null then raise exception 'Unexpected suggested member'; end if;
  select * into v_item from public.setlist_items where id = p_item for update;
  if not found then raise exception 'Setlist slot not found'; end if;
  update public.setlist_items set song_leader_source = p_source,
    song_leader_member_id = case when p_source = 'suggested'
      then private.section_song_leader(v_item.setlist_id, v_item.section) else p_member end
    where id = p_item;
end;
$$;
revoke all on function private.apply_slot_song_leader(uuid, text, uuid) from public, anon, authenticated;
