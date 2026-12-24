begin;
create function public.admin_community_history(p_post uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare recording uuid;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin required' using errcode = '42501'; end if;
  select recording_id into recording from private.community_post_links where post_id = p_post;
  return coalesce((select jsonb_agg(jsonb_build_object('action', a.action, 'detail', jsonb_strip_nulls(
      a.detail || jsonb_build_object('key', coalesce(s.tonic::text, a.detail ->> 'key'),
        'mode', coalesce(s.mode::text, a.detail ->> 'mode'))),
    'actor', case when a.actor_id is not null then private.community_avatar(a.actor_id) end, 'at', a.created_at)
    order by a.created_at desc) from private.community_audit a
    left join private.community_suggestions s on s.id::text = a.detail ->> 'suggestion'
      and s.recording_id = a.recording_id
    where a.recording_id = recording
    and (a.anonymized_at is null or a.anonymized_at > now() - interval '90 days')), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_community_history(uuid) from public, anon;
grant execute on function public.admin_community_history(uuid) to authenticated;
commit;
