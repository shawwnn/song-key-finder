begin;

create table public.setlist_changes (
  id uuid primary key default gen_random_uuid(),
  setlist_id uuid not null references public.setlists(id) on delete cascade,
  setlist_item_id uuid references public.setlist_items(id) on delete set null,
  change_kind text not null check (change_kind in ('planning', 'correction')),
  changed_field text not null check (changed_field in ('song', 'singer', 'key', 'youtube_url')),
  previous_value text,
  next_value text,
  changed_by uuid not null references auth.users(id),
  changed_at timestamptz not null default now(),
  note text check (note is null or char_length(note) <= 500)
);

alter table public.setlist_changes enable row level security;
revoke all on public.setlist_changes from public, anon, authenticated;
grant select, insert on public.setlist_changes to authenticated;

create policy "Members can read team setlist changes"
  on public.setlist_changes for select to authenticated
  using (setlist_id in (select id from public.setlists));

create policy "Members can record their own setlist changes"
  on public.setlist_changes for insert to authenticated
  with check (setlist_id in (select id from public.setlists) and changed_by = (select auth.uid()));

commit;
