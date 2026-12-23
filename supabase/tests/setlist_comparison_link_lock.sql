-- A retrying analysis has already started and keeps its link locked.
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
  insert into public.setlist_teams(id, name) values (team, 'Link lock test');
  insert into public.setlist_team_members(team_id, user_id) values (team, u);
  insert into public.setlists(id, team_id, service_date)
    values (list_id, team, private.active_setlist_service_date(now()));
  insert into public.songs(id, title) values (song, 'Link lock test');
  insert into public.setlist_items(id, setlist_id, song_id, section, position, entered_by, youtube_url)
    values (item, list_id, song, 'praise', 1, u, link);
  job := public.enqueue_setlist_comparison(u, item, link);
  select * into claim from public.claim_analysis();
  perform public.update_analysis_claim(job, claim.lease_token, 'waiting_to_retry', null, null,
    '{"code":"PROVIDER_UNAVAILABLE"}', now() + interval '1 minute');
  begin
    perform private.refresh_setlist_comparison(job, u, link, private.setlist_comparison_snapshot(item));
    raise exception 'Retrying comparison was reset';
  exception when invalid_parameter_value then null;
  end;
  begin
    update public.setlist_items set youtube_url = 'https://youtu.be/abcdefghijk' where id = item;
    raise exception 'Retrying link was editable';
  exception when sqlstate '55000' then null;
  end;
end;
$$;
rollback;
