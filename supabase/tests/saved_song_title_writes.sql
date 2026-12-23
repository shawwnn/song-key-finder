-- Run only in a disposable database after migrations.
begin;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
alter table public.saved_songs disable trigger guard_saved_song_title;
insert into public.saved_songs(id, user_id, song_title, key_tonic, mode)
values ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', 'lEgAcY', 'C', 'Major');
alter table public.saved_songs enable trigger guard_saved_song_title;
insert into public.saved_songs(user_id, song_title, key_tonic, mode)
values ('00000000-0000-4000-8000-000000000002', 'Other Song', 'C', 'Major');
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
declare n integer;
begin
  insert into public.saved_songs(user_id, song_title, key_tonic, mode)
    values (auth.uid(), 'the heart of worship', 'C', 'Major');
  insert into public.saved_songs(user_id, song_title, title_spelling_override, key_tonic, mode)
    values (auth.uid(), 'i love GOD', true, 'C', 'Major');
  update public.saved_songs set artist = 'Artist' where id = '00000000-0000-4000-8000-000000000003';
  if not exists (select 1 from public.saved_songs where song_title = 'lEgAcY')
    or not exists (select 1 from public.saved_songs where song_title = 'The Heart of Worship')
    or not exists (select 1 from public.saved_songs where song_title = 'i love GOD' and title_spelling_override)
    then raise exception 'Formatting or legacy preservation failed'; end if;
  update public.saved_songs set artist = 'Unauthorized' where user_id <> auth.uid();
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'Another user''s song was updated'; end if;
  select count(*) into n from public.saved_songs where user_id <> auth.uid();
  if n <> 0 then raise exception 'Saved songs leaked'; end if;
end;
$$;
rollback;
