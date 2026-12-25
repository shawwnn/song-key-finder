create function private.suggest_new_slot_leader() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.song_leader_source is null then
    new.song_leader_source := 'suggested';
    new.song_leader_member_id := private.section_song_leader(new.setlist_id, new.section);
  end if;
  return new;
end;
$$;
revoke all on function private.suggest_new_slot_leader() from public, anon, authenticated;
create trigger assign_slot_leader_suggestion before insert on public.setlist_items
  for each row execute function private.suggest_new_slot_leader();
