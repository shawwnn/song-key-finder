-- Metadata can be stored once, only under the active comparison lease.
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
begin
  insert into auth.users(id) values (u);
  insert into public.setlist_teams(id, name) values (team, 'Metadata test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Metadata test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  if public.store_setlist_analysis_metadata(job, gen_random_uuid(), null) then
    raise exception 'Wrong lease accepted';
  end if;
  if not public.store_setlist_analysis_metadata(job, claim.lease_token, '{"title":" Source ","author":"Channel"}') then
    raise exception 'Metadata not stored';
  end if;
  if public.store_setlist_analysis_metadata(job, claim.lease_token, null) then
    raise exception 'Metadata overwritten';
  end if;
  if not exists (select 1 from public.analysis_queue_entries where id = job and metadata_status = 'available'
    and source_metadata->>'title' = 'Source') then raise exception 'Metadata mismatch'; end if;
end;
$$;
rollback;
