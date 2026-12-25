begin;
create or replace function private.community_summary(p_post uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r private.community_recordings; post public.song_posts; result jsonb;
begin
  select * into post from public.song_posts where id = p_post and deleted_at is null;
  if not found then return null; end if;
  select c.* into r from private.community_recordings c
    join private.community_post_links l on l.recording_id = c.id where l.post_id = p_post;
  if not found then
    return jsonb_build_object('postId', p_post, 'recordingId', null, 'key', post.key_tonic,
      'mode', post.mode, 'count', 0, 'avatars', '[]'::jsonb, 'suggestions', '[]'::jsonb,
      'keyChanges', false, 'adminOverride', false, 'mySuggestion', null, 'needsReview', true);
  end if;
  select jsonb_build_object('postId', p_post, 'recordingId', r.id, 'key', r.displayed_key,
    'mode', r.displayed_mode, 'keyChanges', r.key_changes, 'adminOverride', r.admin_override,
    'count', (select count(*) from private.community_confirmations c
      join private.community_suggestions s on s.id = c.suggestion_id
      where c.recording_id = r.id and s.tonic = r.displayed_key and s.mode = r.displayed_mode),
    'avatars', coalesce((select jsonb_agg(private.community_avatar(c.reviewer_id) order by c.confirmed_at)
      from private.community_confirmations c join private.community_suggestions s on s.id = c.suggestion_id
      where c.recording_id = r.id and s.tonic = r.displayed_key and s.mode = r.displayed_mode), '[]'::jsonb),
    'mySuggestion', (select suggestion_id from private.community_confirmations
      where recording_id = r.id and reviewer_id = auth.uid()),
    'needsReview', not exists (
      select 1 from private.community_confirmations c
      where c.recording_id = r.id and c.reviewer_id = auth.uid()
    ) or exists (
      select 1 from private.community_confirmations c
      join private.community_suggestions s on s.recording_id = c.recording_id
      where c.recording_id = r.id and c.reviewer_id = auth.uid()
        and not s.dismissed and s.author_id is distinct from auth.uid()
        and s.created_at > c.confirmed_at
    ),
    'suggestions', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'key', s.tonic,
      'mode', s.mode, 'mine', coalesce(s.author_id = auth.uid(), false),
      'count', (select count(*) from private.community_confirmations c where c.suggestion_id = s.id))
      order by s.created_at) from private.community_suggestions s
      where s.recording_id = r.id and not s.dismissed), '[]'::jsonb)) into result;
  return result;
end;
$$;
revoke all on function private.community_summary(uuid) from public, anon, authenticated;
commit;
