-- Requires fixture.sql in the same disposable transaction.
insert into public.song_versions(song_id, service_key, youtube_url, artist)
  values (pg_temp.audit_id(8), 'G', 'https://youtu.be/abcdefghijk', 'Artist');

do $$
begin
  if not exists (
    select 1 from public.song_versions where song_id = pg_temp.audit_id(8) and youtube_video_id = 'abcdefghijk'
  ) then raise exception 'Video identity was not stored'; end if;
  begin
    insert into public.song_versions(song_id, youtube_url) values (pg_temp.audit_id(8), 'https://evil.test');
    raise exception 'Invalid video accepted';
  exception when check_violation then null;
  end;
end;
$$;
