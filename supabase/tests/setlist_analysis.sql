-- Run after migrations in a disposable local Supabase-compatible database.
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
  claim public.analysis_queue_entries;
  old_url text := 'https://youtu.be/dQw4w9WgXcQ';
  new_url text := 'https://youtu.be/abcdefghijk';
begin
  insert into auth.users(id) values (u), (outsider);
  insert into public.setlist_teams(id, name) values (team, 'Test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, old_url);
  if public.can_edit_analysis_setlist(outsider, item) then raise exception 'Access leaked'; end if;
  begin
    perform public.enqueue_setlist_analysis(outsider, item, old_url);
    raise exception 'Unauthorized admission';
  exception when insufficient_privilege then null;
  end;
  job := public.enqueue_setlist_analysis(u, item, old_url);
  if job is null or public.enqueue_setlist_analysis(u, item, old_url) <> job then
    raise exception 'Duplicate admission';
  end if;
  update public.setlist_items set youtube_url = new_url where id = item;
  select * into claim from public.claim_analysis();
  if claim.id <> job or claim.url <> new_url then raise exception 'Queued link not refreshed'; end if;
  begin
    update public.setlist_items set youtube_url = old_url where id = item;
    raise exception 'Processing link was editable';
  exception when sqlstate '55000' then null;
  end;
  if not public.update_analysis_claim(job, claim.lease_token, 'complete',
    null, '{"key":{"tonic":"C","mode":"Major"}}', null, null) then raise exception 'Completion failed'; end if;
  if not exists (select 1 from public.setlist_items
    where id = item and service_key = 'C Major' and key_is_estimated) then raise exception 'Key not applied'; end if;
  update public.setlist_items set service_key = null where id = item;
  job := public.enqueue_setlist_analysis(u, item, new_url);
  select * into claim from public.claim_analysis();
  update public.setlist_items set service_key = 'D' where id = item;
  perform public.update_analysis_claim(job, claim.lease_token, 'complete',
    null, '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  if not exists (select 1 from public.setlist_items
    where id = item and service_key = 'D' and not key_is_estimated) then
    raise exception 'Manual key overwritten';
  end if;
  update public.setlist_items set service_key = null where id = item;
  job := public.enqueue_setlist_analysis(u, item, new_url);
  select * into claim from public.claim_analysis();
  delete from public.setlist_team_members where team_id = team and user_id = u;
  perform public.update_analysis_claim(job, claim.lease_token, 'complete',
    null, '{"key":{"tonic":"C","mode":"Major"}}', null, null);
  if exists (select 1 from public.setlist_items where id = item and service_key is not null) then
    raise exception 'Revoked editor applied a key';
  end if;
end;
$$;
rollback;
