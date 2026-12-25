begin;
create function public.community_review_context() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_email text;
begin
  perform private.community_require_access();
  v_email := private.community_google_email(auth.uid());
  if v_email is not null then
    update private.community_reviewers set user_id = auth.uid(), claimed_at = now(), updated_at = now()
    where community_reviewers.email = v_email and active and user_id is null and claimed_at is null
      and not exists (select 1 from private.community_reviewers where user_id = auth.uid());
  end if;
  return jsonb_build_object('reviewer', private.community_is_reviewer(), 'admin', private.is_saved_song_admin());
end;
$$;
revoke all on function public.community_review_context() from public, anon;
grant execute on function public.community_review_context() to authenticated;
commit;
