alter table public.setlist_items
  add column song_leader_source text,
  add constraint slot_leader_source_valid check (
    (song_leader_source is null and song_leader_member_id is null)
    or (song_leader_source is not null and song_leader_source in ('suggested', 'manual'))
  );
