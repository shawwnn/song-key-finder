alter table public.saved_songs
  add column if not exists idempotency_key uuid;

update public.saved_songs
set idempotency_key = gen_random_uuid()
where idempotency_key is null;

alter table public.saved_songs
  alter column idempotency_key set default gen_random_uuid(),
  alter column idempotency_key set not null;

create unique index if not exists saved_songs_idempotency_key_uidx
  on public.saved_songs (idempotency_key);
