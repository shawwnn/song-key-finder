begin;
create function public.admin_community_history(p_post uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare recording uuid;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  select recording_id into recording from private.community_post_links where post_id = p_post;
  return coalesce((select jsonb_agg(jsonb_build_object('action', action, 'detail', detail,
    'actor', case when actor_id is not null then private.community_avatar(actor_id) end, 'at', created_at)
    order by created_at desc) from private.community_audit where recording_id = recording
    and (anonymized_at is null or anonymized_at > now() - interval '90 days')), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_community_history(uuid) from public, anon;
grant execute on function public.admin_community_history(uuid) to authenticated;
commit;
