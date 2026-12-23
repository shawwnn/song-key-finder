-- Changed or removed links must not be submitted under an old comparison.
begin;
do $$
declare
  u uuid := gen_random_uuid();
  team uuid := gen_random_uuid();
  list_id uuid := gen_random_uuid();
  song uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  claim public.analysis_queue_entries;
  link text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Claim test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Claim test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  perform public.enqueue_setlist_comparison(u, item, link);
  update public.setlist_items set youtube_url = 'https://youtu.be/abcdefghijk' where id = item;
  select * into claim from public.claim_analysis();
  if claim.url is distinct from '' then raise exception 'Stale link submitted'; end if;
end;
$$;
rollback;
