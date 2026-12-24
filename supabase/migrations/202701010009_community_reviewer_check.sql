begin;
create function private.community_is_reviewer() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_app_access() and exists (
    select 1 from private.community_reviewers r
    where r.user_id = auth.uid() and r.active and r.claimed_at is not null
      and r.email = private.community_google_email(auth.uid())
  );
$$;
revoke all on function private.community_is_reviewer() from public, anon, authenticated;
commit;
