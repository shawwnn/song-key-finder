-- Run in a disposable Supabase-compatible database after migrations.
begin;
do $$
declare
  u uuid := gen_random_uuid();
  outsider uuid := gen_random_uuid();
  team uuid := gen_random_uuid();
  list_id uuid := gen_random_uuid();
  song uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  job uuid;
  old_url text := 'https://youtu.be/dQw4w9WgXcQ';
  new_url text := 'https://youtu.be/abcdefghijk';
begin
  insert into auth.users(id) values (u), (outsider);
  insert into public.setlist_teams(id, name) values (team, 'Test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url, service_key)
    values (item, list_id, song, 'praise', 1, u, old_url, 'D');
  begin
    perform public.enqueue_setlist_comparison(outsider, item, old_url);
    raise exception 'Unauthorized admission';
  exception when insufficient_privilege then null;
  end;
  job := public.enqueue_setlist_comparison(u, item, old_url);
  if job is null or public.enqueue_setlist_comparison(u, item, old_url) <> job then
    raise exception 'Duplicate admission';
  end if;
  if not exists (select 1 from public.analysis_queue_entries where id = job and purpose = 'setlist'
    and comparison_snapshot->>'key' = 'D' and comparison_snapshot->>'url' = old_url) then
    raise exception 'Missing snapshot';
  end if;
  update public.setlist_items set youtube_url = new_url where id = item;
  if public.enqueue_setlist_comparison(u, item, new_url) <> job then raise exception 'Duplicate refresh'; end if;
  if not exists (select 1 from public.analysis_queue_entries where id = job and url = new_url
    and comparison_snapshot->>'url' = new_url and attempts = 0) then raise exception 'Refresh failed'; end if;
  delete from public.setlist_team_members where team_id = team and user_id = u;
  begin
    perform public.enqueue_setlist_comparison(u, item, new_url);
    raise exception 'Revoked admission';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
