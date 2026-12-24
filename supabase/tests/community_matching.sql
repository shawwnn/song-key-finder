-- Run after the community voting and lifecycle checks.
do $$
declare a jsonb; b jsonb; denied boolean := false;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  begin
    perform public.confirm_community_key(pg_temp.cid(5), null);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Member could confirm'; end if;
  perform public.match_community_recording(pg_temp.cid(6), pg_temp.cid(5));
  a := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  b := public.read_community_verification(array[pg_temp.cid(6)]) -> 0;
  if a ->> 'recordingId' <> b ->> 'recordingId' then raise exception 'Match failed'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.unlink_community_recording(pg_temp.cid(6));
  b := public.read_community_verification(array[pg_temp.cid(6)]) -> 0;
  if a ->> 'recordingId' = b ->> 'recordingId' or (b ->> 'count')::int <> 0 then
    raise exception 'Unlink moved confirmations';
  end if;
end;
$$;
