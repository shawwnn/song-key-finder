-- Legacy implementation checks run as the database owner with a simulated actor.
-- Requires fixture.sql in the same disposable transaction.
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
select public.update_setlist_song_details(
  pg_temp.audit_id(6), 'praise', 1::smallint, 'G', 'https://youtu.be/abcdefghijk', true, true
);
select public.update_setlist_song_details(pg_temp.audit_id(6), 'praise', 1::smallint, null, null, true, false);

do $$
begin
  begin
    perform public.update_setlist_song_details(pg_temp.audit_id(7), 'praise', 1::smallint, 'A', null, true, false);
    raise exception 'Foreign details update was allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;

do $$
begin
  if not exists (
    select 1 from public.setlist_items where id = pg_temp.audit_id(9)
      and service_key is null and youtube_url = 'https://youtu.be/abcdefghijk' and song_version_id is not null
  ) then raise exception 'Optional detail edit was not synchronized'; end if;
end;
$$;
