begin;

create table public.song_post_history (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.song_posts(id),
  actor_id uuid references auth.users(id),
  previous_value jsonb not null,
  next_value jsonb not null,
  changed_at timestamptz not null default now()
);

alter table public.song_post_history enable row level security;
revoke all on public.song_post_history from public, anon, authenticated;
grant select on public.song_post_history to authenticated;
create policy "Admins read post history" on public.song_post_history
  for select to authenticated using ((select private.is_saved_song_admin()));

create function private.record_song_post_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.song_post_history (post_id, actor_id, previous_value, next_value)
    values (old.id, auth.uid(), to_jsonb(old), to_jsonb(new));
  return new;
end;
$$;

revoke all on function private.record_song_post_change() from public, anon, authenticated;
create trigger record_song_post_change after update on public.song_posts
  for each row execute function private.record_song_post_change();

commit;
