-- Comparison reads require current edit access and a live snapshot.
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
  insert into public.setlist_teams(id, name) values (team, 'Read test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Read test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  job := public.enqueue_setlist_analysis(u, item, link);
  if not exists (select 1 from public.analysis_queue_entries where id = job and purpose = 'setlist') then
    raise exception 'Legacy queue purpose leaked';
  end if;
  if public.read_setlist_comparison(u, item) is not null then raise exception 'Legacy read leaked'; end if;
  if public.enqueue_setlist_comparison(u, item, link) <> job then raise exception 'Legacy upgrade failed'; end if;
  if public.read_setlist_comparison(u, item)->'entry'->>'id' <> job::text then
    raise exception 'Comparison read failed';
  end if;
  select * into claim from public.claim_analysis();
  perform public.update_analysis_claim(job, claim.lease_token, 'complete', null,
    '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  update public.analysis_queue_entries set completed_at = now() - interval '25 hours' where id = job;
  if public.read_setlist_comparison(u, item) is not null then raise exception 'Expired read leaked'; end if;
  delete from public.setlist_team_members where team_id = team and user_id = u;
  begin
    perform public.read_setlist_comparison(u, item);
    raise exception 'Revoked read allowed';
  exception when insufficient_privilege then null;
  end;
  if has_function_privilege('authenticated', 'public.read_setlist_comparison(uuid,uuid)', 'execute') then
    raise exception 'Direct access allowed';
  end if;
end;
$$;
rollback;
