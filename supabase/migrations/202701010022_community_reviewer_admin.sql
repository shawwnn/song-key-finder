begin;
create function public.admin_set_community_reviewer(p_email text, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare email text := lower(btrim(p_email)); target uuid; r record;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  if email is null or char_length(email) not between 3 and 320 or email !~ '^[^ @]+@[^ @]+\.[^ @]+$'
    or p_active is null then raise exception 'Invalid invitation' using errcode = '22023'; end if;
  if p_active then
    select id into target from auth.users where lower(btrim(auth.users.email)) = email
      and private.community_google_email(id) = email limit 1;
    if target is not null and exists (select 1 from private.community_reviewers where user_id = target) then
      delete from private.community_reviewers where community_reviewers.email = email and user_id is null;
      update private.community_reviewers set email = admin_set_community_reviewer.email, active = true,
        granted_by = auth.uid(), updated_at = now() where user_id = target;
    else
      insert into private.community_reviewers(email, user_id, claimed_at, granted_by)
      values (email, target, case when target is not null then now() end, auth.uid())
      on conflict (email) do update set active = true, granted_by = auth.uid(), updated_at = now();
    end if;
  else
    update private.community_reviewers set active = false, updated_at = now()
    where community_reviewers.email = email returning user_id into target;
    if target is not null then
      for r in delete from private.community_confirmations where reviewer_id = target returning recording_id loop
        perform private.community_recalculate(r.recording_id);
      end loop;
    end if;
  end if;
  perform private.community_log(null, case when p_active then 'grant' else 'revoke' end, '{}');
end;
$$;
revoke all on function public.admin_set_community_reviewer(text, boolean) from public, anon;
grant execute on function public.admin_set_community_reviewer(text, boolean) to authenticated;
commit;
