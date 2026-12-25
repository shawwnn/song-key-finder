-- Run only in a disposable database after migrations.
begin;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000011'), ('00000000-0000-4000-8000-000000000012');
insert into public.saved_song_admins(user_id) values ('00000000-0000-4000-8000-000000000011');
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000011', true);
do $$
declare result jsonb;
begin
  result := public.admin_create_saved_song_with_spelling(
    '00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000013',
    '00000000-0000-4000-8000-000000000012', 'create-hash', 'i LOVE grace', null, 'C', 'Major', null,
    '00000000-0000-4000-8000-000000000013', true);
  if result->>'song_title' <> 'i LOVE grace' or result->>'title_spelling_override' <> 'true' then
    raise exception 'Admin spelling override failed';
  end if;
  result := public.admin_update_saved_song_with_spelling(
    '00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-000000000013',
    'update-hash', 'the light of life', null, 'D', 'Major', null, false);
  if result->>'song_title' <> 'The Light of Life' or result->>'title_spelling_override' <> 'false' then
    raise exception 'Admin title formatting failed';
  end if;
  if not exists (select 1 from public.admin_list_saved_songs_with_spelling()
    where song_title = 'The Light of Life' and not title_spelling_override) then
    raise exception 'Admin list omitted spelling state';
  end if;
  perform set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000012', true);
  if exists (select 1 from public.admin_list_saved_songs_with_spelling()) then
    raise exception 'Admin list leaked';
  end if;
  begin
    perform public.admin_update_saved_song_with_spelling(
      '00000000-0000-4000-8000-000000000015', '00000000-0000-4000-8000-000000000013',
      'bad-hash', 'bad', null, 'C', 'Major', null, true);
    raise exception 'Non-admin update accepted';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
