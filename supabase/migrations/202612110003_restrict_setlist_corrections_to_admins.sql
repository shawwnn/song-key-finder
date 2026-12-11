begin;

drop policy if exists "Members can record their own setlist changes" on public.setlist_changes;

create policy "Members can record planning changes"
  on public.setlist_changes for insert to authenticated
  with check (
    change_kind = 'planning'
    and setlist_id in (select id from public.setlists)
    and changed_by = (select auth.uid())
  );

create policy "Admins can record correction changes"
  on public.setlist_changes for insert to authenticated
  with check (
    change_kind = 'correction'
    and setlist_id in (select id from public.setlists)
    and changed_by = (select auth.uid())
    and (select private.is_saved_song_admin())
  );

commit;
