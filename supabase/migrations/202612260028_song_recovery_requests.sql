alter table public.song_duplicate_audit drop constraint song_duplicate_audit_action_check;
alter table public.song_duplicate_audit add constraint song_duplicate_audit_action_check
  check (action in ('dismissed', 'merged', 'recovery_requested'));
create unique index song_recovery_request_uidx on public.song_duplicate_audit ((snapshot->>'merge_audit_id'))
  where action = 'recovery_requested';
