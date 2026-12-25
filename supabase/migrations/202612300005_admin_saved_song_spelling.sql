create function public.admin_create_saved_song_with_spelling(
  p_operation_id uuid, p_saved_song_id uuid, p_target_user_id uuid, p_request_hash text,
  p_song_title text, p_artist text, p_key_tonic text, p_mode text, p_source_url text,
  p_idempotency_key uuid, p_title_spelling_override boolean
) returns jsonb language plpgsql set search_path = '' as $$
declare
  v_previous text := current_setting('songkey.title_spelling_override', true);
  v_result jsonb;
begin
  perform set_config('songkey.title_spelling_override', coalesce(p_title_spelling_override, false)::text, true);
  v_result := public.admin_create_saved_song(p_operation_id, p_saved_song_id, p_target_user_id,
    p_request_hash, p_song_title, p_artist, p_key_tonic, p_mode, p_source_url, p_idempotency_key);
  perform set_config('songkey.title_spelling_override', coalesce(v_previous, ''), true);
  return v_result;
end;
$$;

create function public.admin_update_saved_song_with_spelling(
  p_operation_id uuid, p_saved_song_id uuid, p_request_hash text, p_song_title text,
  p_artist text, p_key_tonic text, p_mode text, p_source_url text, p_title_spelling_override boolean
) returns jsonb language plpgsql set search_path = '' as $$
declare
  v_previous text := current_setting('songkey.title_spelling_override', true);
  v_result jsonb;
begin
  perform set_config('songkey.title_spelling_override', coalesce(p_title_spelling_override, false)::text, true);
  v_result := public.admin_update_saved_song(p_operation_id, p_saved_song_id, p_request_hash,
    p_song_title, p_artist, p_key_tonic, p_mode, p_source_url);
  perform set_config('songkey.title_spelling_override', coalesce(v_previous, ''), true);
  return v_result;
end;
$$;

revoke all on function public.admin_create_saved_song_with_spelling(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid, boolean) from public, anon;
revoke all on function public.admin_update_saved_song_with_spelling(
  uuid, uuid, text, text, text, text, text, text, boolean) from public, anon;
grant execute on function public.admin_create_saved_song_with_spelling(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid, boolean) to authenticated;
grant execute on function public.admin_update_saved_song_with_spelling(
  uuid, uuid, text, text, text, text, text, text, boolean) to authenticated;
