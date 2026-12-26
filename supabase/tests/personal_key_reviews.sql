-- Run after community_fixture.sql in the same transaction.
do $$
declare
  page jsonb;
  history jsonb;
  own_suggestion uuid;
  recording uuid;
  denied boolean := false;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  begin
    perform public.list_personal_key_reviews('', 0, false);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Non-reviewer could read personal queue'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  page := public.list_personal_key_reviews('Song A', 0, false);
  if jsonb_array_length(page) <> 2 then raise exception 'Pending search failed'; end if;
  perform public.confirm_community_key(pg_temp.cid(5), null);
  history := public.list_personal_key_reviews('Song A', 0, true);
  if jsonb_array_length(history) <> 1 then raise exception 'Confirmation missing from history'; end if;

  -- Another reviewer still has an independent pending review.
  perform set_config('request.jwt.claim.sub', pg_temp.cid(3)::text, true);
  page := public.list_personal_key_reviews('Song A', 0, false);
  if jsonb_array_length(page) <> 2 then raise exception 'Other reviewer lost pending work'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  own_suggestion := public.suggest_community_key(pg_temp.cid(5), 'D', 'Minor');
  recording := (public.read_community_verification(array[pg_temp.cid(5)]) -> 0 ->> 'recordingId')::uuid;
  history := public.list_personal_key_reviews('Song A', 0, true);
  if jsonb_array_length(history) <> 1 then raise exception 'Correction did not complete review'; end if;
  denied := false;
  begin
    perform public.confirm_community_key(pg_temp.cid(5), own_suggestion);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Reviewer confirmed own suggestion'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  perform public.suggest_community_key(pg_temp.cid(5), 'C#', 'Minor');
  -- now() is fixed for this transaction. Set a later timestamp for the new suggestion.
  update private.community_suggestions set created_at = (
    select reviewed_at + interval '1 microsecond' from private.community_reviews
    where recording_id = recording and reviewer_id = pg_temp.cid(2)
  ) where recording_id = recording and tonic = 'C#' and mode = 'Minor';
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  page := public.list_personal_key_reviews('Song A', 0, false);
  if jsonb_array_length(page) <> 2 then raise exception 'New suggestion did not reopen review'; end if;
  perform public.acknowledge_community_review(pg_temp.cid(5));
  history := public.list_personal_key_reviews('Song A', 0, true);
  if jsonb_array_length(history) <> 1 then raise exception 'Acknowledgment did not complete review'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.override_community_key(pg_temp.cid(5), own_suggestion, false);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  page := public.list_personal_key_reviews('Song A', 0, false);
  if jsonb_array_length(page) <> 2 then raise exception 'Displayed key change did not reopen review'; end if;

  insert into public.song_posts(id, poster_id, title, key_tonic, mode)
    values (pg_temp.cid(8), pg_temp.cid(2), 'My matching post', 'G', 'Major');
  perform public.match_community_recording(pg_temp.cid(8), pg_temp.cid(5));
  page := public.list_personal_key_reviews('Song A', 0, false);
  if jsonb_array_length(page) <> 1 then raise exception 'Matched own submission was not excluded'; end if;
  denied := false;
  begin
    perform public.confirm_community_key(pg_temp.cid(5), null);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Reviewer reviewed matched own submission'; end if;
end;
$$;

-- Unlinked posts provide a deterministic pagination boundary.
insert into public.song_posts(id, poster_id, title, key_tonic, mode)
select pg_temp.cid(100 + n), pg_temp.cid(4), 'Paging song ' || n, 'G', 'Major'
from generate_series(1, 25) n;
do $$
declare first_page jsonb; second_page jsonb; first_ids uuid[]; second_ids uuid[];
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  first_page := public.list_personal_key_reviews('Paging song', 0, false);
  second_page := public.list_personal_key_reviews('Paging song', 20, false);
  if jsonb_array_length(first_page) <> 21 or jsonb_array_length(second_page) <> 5 then
    raise exception 'Unexpected pagination size';
  end if;
  select array_agg((e -> 'post' ->> 'id')::uuid order by n) into first_ids
    from jsonb_array_elements(first_page) with ordinality as items(e, n);
  select array_agg((e -> 'post' ->> 'id')::uuid) into second_ids
    from jsonb_array_elements(second_page) e;
  if not first_ids[21] = any(second_ids) then raise exception 'Pagination boundary unstable'; end if;
end;
$$;

do $$
declare history jsonb; denied boolean := false;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  perform public.confirm_community_key(pg_temp.cid(7), null);
  history := public.list_personal_key_reviews('Song B', 0, true);
  if jsonb_array_length(history) <> 1 then raise exception 'Expected completed review'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.admin_set_community_reviewer('review2@example.test', false);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  begin
    perform public.list_personal_key_reviews('', 0, false);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Revoked reviewer retained queue access'; end if;

  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.admin_set_community_reviewer('review2@example.test', true);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  history := public.list_personal_key_reviews('Song B', 0, true);
  if jsonb_array_length(history) <> 0 then raise exception 'Revoked review survived regrant'; end if;
end;
$$;
