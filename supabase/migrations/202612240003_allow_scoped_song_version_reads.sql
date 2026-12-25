begin;

grant select on public.song_versions to authenticated;
create policy "Members can read versions on visible setlists"
  on public.song_versions for select to authenticated
  using (
    (select private.is_saved_song_admin()) or exists (
      select 1 from public.setlist_items as item where item.song_version_id = song_versions.id
    )
  );

commit;
