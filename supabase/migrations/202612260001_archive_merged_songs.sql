-- Archived IDs remain available for audit and reviewed recovery.
alter table public.songs
  add column merged_into uuid references public.songs(id),
  add column archived_at timestamptz,
  add constraint songs_archive_consistent check (
    (merged_into is null and archived_at is null) or
    (merged_into is not null and merged_into <> id and archived_at is not null)
  );

create policy "Only active songs are visible" on public.songs as restrictive
  for select to authenticated using (merged_into is null);
