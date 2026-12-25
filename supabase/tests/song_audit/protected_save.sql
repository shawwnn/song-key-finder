-- Legacy implementation checks run as the database owner with a simulated actor.
-- Requires fixture.sql in the same disposable transaction.
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);

do $$
declare
  v_first uuid;
  v_replay uuid;
begin
  v_first := public.save_setlist_song(pg_temp.audit_id(6), 'praise', 2::smallint, null,
    'New Song', 'G', 'https://youtu.be/abcdefghijk', 'Artist', null, false);
  v_replay := public.save_setlist_song(pg_temp.audit_id(6), 'praise', 2::smallint, null,
    'New Song', 'G', 'https://youtu.be/abcdefghijk', 'Artist', null, false);
  if v_first <> v_replay then raise exception 'Retry created another slot'; end if;

  begin
    perform public.save_setlist_song(pg_temp.audit_id(7), 'worship', 1::smallint, null,
      'Forbidden', null, null, null, null, false);
    raise exception 'Foreign setlist save was allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.save_setlist_song(pg_temp.audit_id(6), 'worship', 1::smallint, pg_temp.audit_id(8),
      null, null, null, null, null, false);
    raise exception 'Repeated song was allowed';
  exception when unique_violation then null;
  end;
end;
$$;

do $$
begin
  if not exists (
    select 1 from public.team_repertoire as r join public.songs as s on s.id = r.song_id
    where r.team_id = pg_temp.audit_id(4) and s.title = 'New Song'
  ) then raise exception 'Repertoire membership missing'; end if;
  if exists (select 1 from public.songs where title = 'Forbidden') then
    raise exception 'Rejected save left a song behind';
  end if;
end;
$$;
