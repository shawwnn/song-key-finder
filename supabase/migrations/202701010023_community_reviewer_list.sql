begin;
create function public.admin_list_community_reviewers() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('email', email, 'active', active,
    'claimed', user_id is not null) order by email) from private.community_reviewers), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_list_community_reviewers() from public, anon;
grant execute on function public.admin_list_community_reviewers() to authenticated;
commit;
