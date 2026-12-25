-- Run after community_fixture.sql in the same transaction.
do $$
declare suggestion uuid; summary jsonb;
begin
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'count')::int <> 0 then raise exception 'Expected unconfirmed'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  perform public.confirm_community_key(pg_temp.cid(5), null);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  suggestion := public.suggest_community_key(pg_temp.cid(5), 'Db', 'Minor');
  perform set_config('request.jwt.claim.sub', pg_temp.cid(3)::text, true);
  perform public.confirm_community_key(pg_temp.cid(5), suggestion);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if summary ->> 'key' <> 'G' then raise exception 'Tie changed current key'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  perform public.confirm_community_key(pg_temp.cid(5), suggestion);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if summary ->> 'key' <> 'C#' or (summary ->> 'count')::int <> 2 then
    raise exception 'Expected normalized majority';
  end if;
  if summary::text like '%@example.test%' then raise exception 'Email leaked'; end if;
  perform public.withdraw_community_key(pg_temp.cid(5));
end;
$$;
