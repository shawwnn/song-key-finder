-- Shared capacity includes personal jobs and setlist comparisons.
begin;
do $$
declare
  u uuid := gen_random_uuid();
  team uuid := gen_random_uuid();
  list_id uuid := gen_random_uuid();
  song uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  job uuid;
  link text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Capacity test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Capacity test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  for n in 1..10 loop
    if public.enqueue_analysis(null, lpad(to_hex(n), 64, '0'), link) is null then
      raise exception 'Early capacity limit';
    end if;
  end loop;
  if public.enqueue_setlist_comparison(u, item, link) is not null then raise exception 'Capacity exceeded'; end if;
  delete from public.analysis_queue_entries where guest_hash = lpad(to_hex(1), 64, '0');
  job := public.enqueue_setlist_comparison(u, item, link);
  if job is null or public.enqueue_setlist_comparison(u, item, link) <> job then
    raise exception 'Full queue blocked existing comparison';
  end if;
end;
$$;
rollback;
