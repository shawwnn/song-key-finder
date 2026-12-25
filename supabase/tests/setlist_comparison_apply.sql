-- Apply only a stored estimate to the currently reviewed slot.
begin;
do $$
declare
  u uuid := gen_random_uuid();
  team uuid := gen_random_uuid();
  list_id uuid := gen_random_uuid();
  song uuid := gen_random_uuid();
  item uuid := gen_random_uuid();
  job uuid;
  claim public.analysis_queue_entries;
  expected jsonb;
  response jsonb;
  link text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Review test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Review test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url, service_key)
    values (item, list_id, song, 'praise', 1, u, link, 'D');
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null,
    '{"key":{"tonic":"C","mode":"Major"},"alternatives":[{"tonic":"E","mode":"Minor"}]}', null, null);
  expected := public.read_setlist_comparison(u, item)->'current';
  response := public.apply_setlist_comparison(u, item, job, expected, 'F Major', false);
  if response->>'status' <> 'conflict' then raise exception 'Invented key accepted'; end if;
  response := public.apply_setlist_comparison(u, item, job, expected, 'E Minor', false);
  if response->>'status' <> 'saved' then raise exception 'Estimate not applied'; end if;
  if not exists (select 1 from public.setlist_items where id = item and service_key = 'E Minor'
    and key_is_estimated) then raise exception 'Estimate not marked'; end if;
  if not exists (select 1 from public.setlist_changes where setlist_item_id = item and changed_field = 'key'
    and previous_value = 'D' and next_value = 'E Minor') then raise exception 'Audit missing'; end if;
  response := public.apply_setlist_comparison(u, item, job, expected, 'C Major', false);
  if response->>'status' <> 'conflict' then raise exception 'Stale review accepted'; end if;
end;
$$;
rollback;
