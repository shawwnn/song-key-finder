-- Run after community_fixture.sql and community_votes.sql.
do $$
declare suggestion uuid; summary jsonb; denied boolean := false;
begin
  suggestion := public.suggest_community_key(pg_temp.cid(5), 'F', 'Major');
  begin
    perform public.confirm_community_key(pg_temp.cid(5), suggestion);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Self-confirmation allowed'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.override_community_key(pg_temp.cid(5), suggestion);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if summary ->> 'key' <> 'F' or not (summary ->> 'adminOverride')::boolean then
    raise exception 'Override missing';
  end if;
  perform public.override_community_key(pg_temp.cid(5), null, true);
  perform public.admin_set_community_reviewer('review3@example.test', false);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'count')::int <> 0 then raise exception 'Revoked vote retained'; end if;
  perform public.admin_set_community_reviewer('review3@example.test', true);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'count')::int <> 0 then raise exception 'Old vote restored'; end if;
end;
$$;
