-- Attribution belongs to a weekly slot, never to a catalog version.
alter table public.setlist_items
  add column song_leader_member_id uuid references public.setlist_roster_members(id);
