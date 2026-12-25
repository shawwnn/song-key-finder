-- Run after the other community verification checks.
do $$
declare summary jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  perform public.confirm_community_key(pg_temp.cid(5), null);
  update auth.users set email = 'changed@example.test' where id = pg_temp.cid(2);
  update auth.identities set identity_data = '{"email":"changed@example.test","email_verified":true}'
    where user_id = pg_temp.cid(2);
  if (public.community_review_context() ->> 'reviewer')::boolean then raise exception 'Email pause failed'; end if;
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'count')::int <> 1 then raise exception 'Email change removed previous vote'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  perform public.admin_set_community_reviewer('changed@example.test', true);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  if not (public.community_review_context() ->> 'reviewer')::boolean then raise exception 'Reapproval failed'; end if;
  delete from auth.users where id = pg_temp.cid(2);
  perform set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
  summary := public.read_community_verification(array[pg_temp.cid(5)]) -> 0;
  if (summary ->> 'count')::int <> 0 then raise exception 'Deleted reviewer still counted'; end if;
  if not exists (select 1 from private.community_audit where anonymized_at is not null and actor_id is null)
    then raise exception 'Audit not anonymized'; end if;
end;
$$;
