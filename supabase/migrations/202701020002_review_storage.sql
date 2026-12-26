begin;

alter table private.community_recordings
  add column displayed_changed_at timestamptz not null default now();

create function private.community_track_display_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.displayed_key, new.displayed_mode) is distinct from (old.displayed_key, old.displayed_mode) then
    new.displayed_changed_at := clock_timestamp();
  end if;
  return new;
end;
$$;
create trigger community_display_changed before update on private.community_recordings
for each row execute function private.community_track_display_change();
revoke all on function private.community_track_display_change() from public, anon, authenticated;

create table private.community_reviews (
  recording_id uuid not null references private.community_recordings(id),
  reviewer_id uuid not null references private.community_reviewers(user_id) on delete cascade,
  reviewed_at timestamptz not null,
  displayed_key private.community_tonic not null,
  displayed_mode private.community_mode not null,
  primary key (recording_id, reviewer_id)
);
alter table private.community_reviews enable row level security;
revoke all on private.community_reviews from public, anon, authenticated;

commit;
