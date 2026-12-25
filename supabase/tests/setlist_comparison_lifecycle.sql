-- Exercise the complete comparison flow with an existing manual key.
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
  review jsonb;
  response jsonb;
  link text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Lifecycle test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Entered Song');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url, service_key)
    values (item, list_id, song, 'praise', 1, u, link, 'D');
  job := public.enqueue_setlist_comparison(u, item, link);
  if public.enqueue_setlist_comparison(u, item, link) is distinct from job then raise exception 'Duplicate job'; end if;
  select * into claim from public.claim_analysis();
  perform public.store_setlist_analysis_metadata(job, claim.lease_token, '{"title":"Source Song","author":"Channel"}');
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null,
    '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  review := public.read_setlist_comparison(u, item);
  if review->'entry'->'source_metadata'->>'title' is distinct from 'Source Song' then
    raise exception 'Missing source';
  end if;
  if review->'current'->>'key' is distinct from 'D' then raise exception 'Manual key overwritten'; end if;
  response := public.apply_setlist_comparison(u, item, job, review->'current', 'C Major', false);
  if response->>'status' is distinct from 'saved' then raise exception 'Review not saved'; end if;
  if not exists (select 1 from public.songs where id = song and title = 'Entered Song') then
    raise exception 'Shared title changed';
  end if;
  update public.analysis_queue_entries set completed_at = now() - interval '25 hours' where id = job;
  if public.read_setlist_comparison(u, item) is not null then raise exception 'Expired result visible'; end if;
  delete from public.setlist_team_members where team_id = team and user_id = u;
  begin
    perform public.read_setlist_comparison(u, item);
    raise exception 'Revoked access allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
