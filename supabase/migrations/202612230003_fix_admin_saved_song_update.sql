begin;

create or replace function public.admin_update_saved_song(
  p_operation_id uuid, p_saved_song_id uuid, p_request_hash text, p_song_title text,
  p_artist text, p_key_tonic text, p_mode text, p_source_url text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_result jsonb;
begin
  v_result := private.claim_admin_saved_song_operation(
    p_operation_id, p_saved_song_id, null, 'update', p_request_hash
  );
  if v_result is not null then return v_result; end if;

  update public.saved_songs as saved
  set song_title = p_song_title, artist = p_artist, key_tonic = p_key_tonic,
    mode = p_mode, source_url = p_source_url
  where saved.id = p_saved_song_id
  returning to_jsonb(saved) into v_result;

  update public.admin_saved_song_operations set after_row = v_result where operation_id = p_operation_id;
  return v_result;
end;
$$;

revoke all on function public.admin_update_saved_song(uuid, uuid, text, text, text, text, text, text)
  from public, anon;
grant execute on function public.admin_update_saved_song(uuid, uuid, text, text, text, text, text, text)
  to authenticated;
commit;
