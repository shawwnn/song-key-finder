begin;

create table public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null check (
    title = btrim(title)
    and char_length(title) between 1 and 200
    and title !~ '^[[:space:]]*$'
  )
);

alter table public.songs enable row level security;
revoke all on table public.songs from public, anon, authenticated;

commit;
