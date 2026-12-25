alter table public.setlist_changes drop constraint setlist_changes_changed_field_check;
alter table public.setlist_changes add constraint setlist_changes_changed_field_check
  check (changed_field in ('song', 'singer', 'key', 'youtube_url', 'song_leader', 'order', 'service_date', 'setlist'));
