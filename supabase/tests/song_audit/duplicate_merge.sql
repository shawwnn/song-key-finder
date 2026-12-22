insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
insert into public.song_versions(song_id, service_key, youtube_url, artist)
  values (pg_temp.audit_id(40), 'G', 'https://youtu.be/abcdefghijk', 'Artist');
insert into public.setlists(id, team_id, service_date)
  values (pg_temp.audit_id(42), pg_temp.audit_id(4), current_date - 1);
insert into public.setlist_items(id, setlist_id, section, position, song_id, service_key, youtube_url, entered_by)
  values (pg_temp.audit_id(43), pg_temp.audit_id(42), 'praise', 1, pg_temp.audit_id(40), 'G',
    'https://youtu.be/abcdefghijk', pg_temp.audit_id(1));
insert into public.team_repertoire(team_id, song_id, added_by) values
  (pg_temp.audit_id(4), pg_temp.audit_id(40), pg_temp.audit_id(1)),
  (pg_temp.audit_id(4), pg_temp.audit_id(8), pg_temp.audit_id(1)),
  (pg_temp.audit_id(5), pg_temp.audit_id(40), pg_temp.audit_id(2));
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid; token text;
begin
  select concern_id into c from public.admin_read_song_duplicates(0) where song_b = pg_temp.audit_id(40);
  token := public.admin_song_duplicate_preview(c)->>'token';
  begin
    perform public.admin_merge_songs(c, pg_temp.audit_id(8), 'stale');
    raise exception 'Stale preview accepted';
  exception when raise_exception then if sqlerrm <> 'MERGE_PREVIEW_CHANGED' then raise; end if;
  end;
  perform public.admin_merge_songs(c, pg_temp.audit_id(8), token);
  if public.admin_song_duplicate_count() <> 0 then raise exception 'Concern remains active'; end if;
end;
$$;
reset role;
do $$ begin
  if not exists (select 1 from public.songs where id = pg_temp.audit_id(40) and merged_into = pg_temp.audit_id(8))
    or not exists (select 1 from public.setlist_items where id = pg_temp.audit_id(43) and song_id = pg_temp.audit_id(8))
    or not exists (select 1 from public.song_versions where song_id = pg_temp.audit_id(8) and artist = 'Artist')
    or (select count(*) from public.team_repertoire where song_id = pg_temp.audit_id(8)) <> 2
    or exists (select 1 from public.team_repertoire where song_id = pg_temp.audit_id(40))
    or not exists (select 1 from public.song_duplicate_audit where action = 'merged' and snapshot ? 'records') then
    raise exception 'Merge did not preserve references and audit';
  end if;
end; $$;
