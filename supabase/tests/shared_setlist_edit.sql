-- Run only against an isolated local Supabase database after all migrations.
-- All fixture changes are rolled back.
begin;
do $$
declare
  editor uuid := '00000000-0000-4000-8000-000000000001';
  admin_id uuid := '00000000-0000-4000-8000-000000000002';
  team uuid := '00000000-0000-4000-8000-000000000003';
  list_id uuid := '00000000-0000-4000-8000-000000000004';
  member uuid := '00000000-0000-4000-8000-000000000005';
  result jsonb;
begin
  insert into auth.users(id, email, raw_user_meta_data) values
    (editor, 'editor@example.invalid', '{"full_name":"Test Editor"}'),
    (admin_id, 'admin@example.invalid', '{}');
  insert into public.saved_song_admins(user_id) values (admin_id);
  insert into public.setlist_teams(id, name) values (team, 'Test team');
  insert into public.setlists(id, team_id, service_date) values (list_id, team, '2026-12-20');
  insert into public.setlist_roster_members(id, team_id, display_name) values (member, team, 'Leader');

  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'A', null, false);
  if result->>'status' <> 'saved' then raise exception 'Add failed: %', result; end if;
  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'B', 'A', false);
  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'C', 'B', false);
  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'D', 'C', false);
  if result->>'status' <> 'confirmation_required' or (result->>'count')::integer <> 3 then
    raise exception 'Warning missing: %', result;
  end if;
  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'D', 'C', true);
  if result->>'status' <> 'saved' then raise exception 'Confirmation failed: %', result; end if;
  result := public.edit_shared_setlist(editor, list_id, 'song', 'worship', 1::smallint, 'E', 'C', true);
  if result->>'status' <> 'conflict' then raise exception 'Stale write accepted'; end if;
  perform public.edit_shared_setlist(editor, list_id, 'key', 'worship', 1::smallint, 'G', null, false);
  perform public.edit_shared_setlist(editor, list_id, 'youtube_url', 'worship', 1::smallint, 'https://youtu.be/abcd1234efg', null, false);
  perform public.edit_shared_setlist(editor, list_id, 'singer', 'worship', null, member::text, null, false);
  result := public.edit_shared_setlist(editor, list_id, 'order', 'worship', null, null, '[]', false);
  if result->>'status' <> 'conflict' then raise exception 'Stale swap accepted'; end if;
  perform public.edit_shared_setlist(editor, list_id, 'order', 'worship', null, null,
    '[{"song":"D","key":"G","youtube_url":"https://youtu.be/abcd1234efg"},null]', false);
  perform public.edit_shared_setlist(editor, list_id, 'song', 'worship', 2::smallint, null, 'D', true);
  if not exists (select 1 from public.setlist_changes where setlist_id = list_id and
    changed_by = editor and changed_field = 'song' and previous_value = 'A' and next_value = 'B') then
    raise exception 'Trusted before/after audit missing';
  end if;
  if not exists (select 1 from public.setlist_changes where setlist_id = list_id and
    changed_field = 'key' and previous_value = 'G' and next_value is null) then
    raise exception 'Cleared key audit missing';
  end if;
  if not exists (select 1 from public.read_shared_setlist_audit(list_id, 0, 100)
    where actor_id = editor and actor = 'editor@example.invalid') then
    raise exception 'Verified audit actor missing';
  end if;
  begin
    perform public.edit_shared_setlist(editor, list_id, 'setlist', null, null, null, null, false);
    raise exception 'Non-admin deletion accepted';
  exception when insufficient_privilege then null;
  end;
  result := public.edit_shared_setlist(admin_id, list_id, 'setlist', null, null, null, null, false);
  if result->>'status' <> 'saved' then raise exception 'Admin deletion failed'; end if;
  if has_function_privilege('authenticated', 'public.edit_shared_setlist(uuid,uuid,text,text,smallint,text,text,boolean)', 'execute')
    or has_table_privilege('authenticated', 'public.setlist_changes', 'select')
    or has_table_privilege('authenticated', 'public.setlist_changes', 'insert')
    or has_table_privilege('authenticated', 'public.setlist_items', 'update') then
    raise exception 'Direct write bypass remains';
  end if;
end;
$$;
rollback;
