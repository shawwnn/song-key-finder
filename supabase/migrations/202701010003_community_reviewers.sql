begin;
create table private.community_reviewers (
  email text primary key check (email = lower(btrim(email)) and char_length(email) between 3 and 320),
  user_id uuid unique references auth.users(id) on delete cascade,
  claimed_at timestamptz,
  active boolean not null default true,
  granted_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table private.community_reviewers enable row level security;
revoke all on private.community_reviewers from public, anon, authenticated;
commit;
