-- Legacy implementation checks run as the database owner with a simulated actor.
insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Second Song');
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  begin
    perform public.save_setlist_song_with_leader(pg_temp.audit_id(6), 'praise', 2::smallint,
      pg_temp.audit_id(40), null, null, null, null, null, false, 'manual', pg_temp.audit_id(12));
    raise exception 'Cross-team save accepted';
  exception when raise_exception then
    if sqlerrm <> 'Song Leader must belong to the setlist team' then raise; end if;
  end;
end; $$;
do $$ begin
  if exists (select 1 from public.setlist_items where setlist_id = pg_temp.audit_id(6) and position = 2)
    then raise exception 'Failed save left a slot'; end if;
  if exists (select 1 from public.team_repertoire where team_id = pg_temp.audit_id(4)
      and song_id = pg_temp.audit_id(40))
    then raise exception 'Failed save left repertoire'; end if;
end; $$;
