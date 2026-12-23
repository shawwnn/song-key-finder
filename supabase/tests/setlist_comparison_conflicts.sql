-- Expiry, changed links and revoked membership invalidate application.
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
  insert into public.setlist_teams(id, name) values (team, 'Conflict test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Conflict test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url, service_key)
    values (item, list_id, song, 'praise', 1, u, link, 'D');
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null,
    '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  expected := public.read_setlist_comparison(u, item)->'current';
  update public.analysis_queue_entries set completed_at = now() - interval '25 hours' where id = job;
  response := public.apply_setlist_comparison(u, item, job, expected, 'C Major', false);
  if response->>'status' <> 'conflict' then raise exception 'Expired result accepted'; end if;
  update public.analysis_queue_entries set completed_at = now() where id = job;
  update public.setlist_items set youtube_url = 'https://youtu.be/abcdefghijk' where id = item;
  expected := private.setlist_comparison_snapshot(item);
  response := public.apply_setlist_comparison(u, item, job, expected, 'C Major', false);
  if response->>'status' <> 'conflict' then raise exception 'Changed link accepted'; end if;
  delete from public.setlist_team_members where team_id = team and user_id = u;
  begin
    perform public.apply_setlist_comparison(u, item, job, expected, 'C Major', false);
    raise exception 'Revoked editor applied result';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
