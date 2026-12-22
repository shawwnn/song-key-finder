insert into public.song_versions(song_id, service_key, youtube_url)
  values (pg_temp.audit_id(8), 'G', 'https://youtu.be/abcdefghijk');
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
begin
  if (select count(*) from public.match_setlist_song_version(pg_temp.audit_id(6),
      ' audit song ', 'G', 'https://www.youtube.com/watch?v=abcdefghijk')) <> 1 then
    raise exception 'Exact version not found';
  end if;
  if exists (select 1 from public.match_setlist_song_version(pg_temp.audit_id(6),
      'Audit Song', 'A', 'https://youtu.be/abcdefghijk')) then raise exception 'Wrong key matched'; end if;
  begin
    perform public.match_setlist_song_version(pg_temp.audit_id(7), 'Audit Song', 'G', 'https://youtu.be/abcdefghijk');
    raise exception 'Cross-team request allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
