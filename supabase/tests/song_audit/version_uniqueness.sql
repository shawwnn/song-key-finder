-- Requires fixture.sql in the same disposable transaction.
do $$
begin
  insert into public.song_versions(song_id, service_key, youtube_url, artist)
    values (pg_temp.audit_id(8), 'G', 'https://youtu.be/abcdefghijk', 'Artist');
  begin
    insert into public.song_versions(song_id, service_key, youtube_url, artist)
      values (pg_temp.audit_id(8), 'G', 'https://www.youtube.com/watch?v=abcdefghijk', 'artist');
    raise exception 'Duplicate version accepted';
  exception when unique_violation then null;
  end;
  insert into public.song_versions(song_id) values (pg_temp.audit_id(8)) on conflict do nothing;
  begin
    insert into public.song_versions(song_id) values (pg_temp.audit_id(8));
    raise exception 'Duplicate unspecified version accepted';
  exception when unique_violation then null;
  end;
  insert into public.song_versions(song_id, service_key, youtube_url, artist)
    values (pg_temp.audit_id(8), 'G', 'https://youtu.be/abcdefghijk', 'Other artist');
end;
$$;
