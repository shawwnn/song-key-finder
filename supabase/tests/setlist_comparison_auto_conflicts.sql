-- Edits and revoked access prevent automatic key application.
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
  link text := 'https://youtu.be/dQw4w9WgXcQ';
  result jsonb := '{"key":{"tonic":"C","mode":"Major"}}';
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Auto conflict test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Auto conflict test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  update public.setlist_items set service_key = 'D' where id = item;
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null, result, null, null);
  if not exists (select 1 from public.setlist_items where id = item and service_key = 'D') then
    raise exception 'Edited key overwritten';
  end if;
  delete from public.analysis_queue_entries where id = job;
  update public.setlist_items set service_key = null where id = item;
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  delete from public.setlist_team_members where team_id = team and user_id = u;
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null, result, null, null);
  if exists (select 1 from public.setlist_items where id = item and service_key is not null) then
    raise exception 'Revoked editor filled key';
  end if;
end;
$$;
rollback;
