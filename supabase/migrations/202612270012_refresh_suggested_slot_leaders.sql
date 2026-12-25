create function private.refresh_suggested_slot_leaders() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.praise_leader_member_id, new.praise_leader_id) is distinct from
      (old.praise_leader_member_id, old.praise_leader_id) then
    update public.setlist_items set song_leader_member_id = private.section_song_leader(new.id, 'praise')
      where setlist_id = new.id and section = 'praise' and song_leader_source = 'suggested';
  end if;
  if (new.worship_leader_member_id, new.worship_leader_id) is distinct from
      (old.worship_leader_member_id, old.worship_leader_id) then
    update public.setlist_items set song_leader_member_id = private.section_song_leader(new.id, 'worship')
      where setlist_id = new.id and section = 'worship' and song_leader_source = 'suggested';
  end if;
  return null;
end;
$$;
revoke all on function private.refresh_suggested_slot_leaders() from public, anon, authenticated;
create trigger refresh_suggested_slot_leaders after update of
  praise_leader_member_id, praise_leader_id, worship_leader_member_id, worship_leader_id on public.setlists
  for each row execute function private.refresh_suggested_slot_leaders();
