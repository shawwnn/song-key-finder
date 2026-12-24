begin;
create function public.read_community_verification(p_posts uuid[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.community_require_access();
  if p_posts is null or cardinality(p_posts) > 100 then
    raise exception 'At most 100 posts allowed' using errcode = '22023';
  end if;
  return coalesce((select jsonb_agg(private.community_summary(id)) from public.song_posts
    where id = any(p_posts) and deleted_at is null), '[]'::jsonb);
end;
$$;
revoke all on function public.read_community_verification(uuid[]) from public, anon;
grant execute on function public.read_community_verification(uuid[]) to authenticated;
commit;
