begin;

drop policy "Authenticated users can add shared songs" on public.songs;
drop policy "Team members can add setlist items" on public.setlist_items;
drop policy "Team members can update setlist items" on public.setlist_items;
revoke insert, update, delete on public.songs from authenticated;
revoke insert, update, delete on public.setlist_items from authenticated;

commit;
