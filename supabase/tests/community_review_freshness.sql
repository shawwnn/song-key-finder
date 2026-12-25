-- Run after community_fixture.sql in the same transaction.
do $$
declare summary jsonb; original uuid; correction uuid;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if not (summary ->> 'needsReview')::boolean then raise exception 'New post must need review'; end if;
  perform public.confirm_community_key(pg_temp.cid(5), null);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  original := (summary ->> 'mySuggestion')::uuid;
  if (summary ->> 'needsReview')::boolean then raise exception 'Confirmed post must be reviewed'; end if;

  -- This fixture uses one transaction, so move the original timestamps explicitly.
  update private.community_suggestions set created_at = now() - interval '2 minutes'
    where recording_id = (summary ->> 'recordingId')::uuid;
  update private.community_confirmations set confirmed_at = now() - interval '1 minute'
    where recording_id = (summary ->> 'recordingId')::uuid and reviewer_id = pg_temp.cid(2);

  perform public.suggest_community_key(pg_temp.cid(5), 'D', 'Minor');
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'needsReview')::boolean then raise exception 'Own suggestion reopened review'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  correction := public.suggest_community_key(pg_temp.cid(5), 'C#', 'Minor');
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if not (summary ->> 'needsReview')::boolean then raise exception 'New correction did not reopen review'; end if;

  -- Reconfirm the original key to acknowledge the new suggestion.
  perform public.confirm_community_key(pg_temp.cid(5), original);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'needsReview')::boolean then raise exception 'Reconfirmation did not complete review'; end if;
end;
$$;
