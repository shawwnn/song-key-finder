begin;

create or replace function public.admin_create_saved_song(
  p_operation_id uuid, p_saved_song_id uuid, p_target_user_id uuid, p_request_hash text,
  p_song_title text, p_artist text, p_key_tonic text, p_mode text, p_source_url text, p_idempotency_key uuid
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_result jsonb;
begin
  v_result := private.claim_admin_saved_song_operation(
    p_operation_id, p_saved_song_id, p_target_user_id, 'create', p_request_hash
  );
  if v_result is not null then return v_result; end if;

  insert into public.saved_songs as saved
    (id, user_id, song_title, artist, key_tonic, mode, source_url, idempotency_key)
  values (p_saved_song_id, p_target_user_id, p_song_title, p_artist, p_key_tonic, p_mode,
    p_source_url, p_idempotency_key)
  returning to_jsonb(saved) into v_result;

  update public.admin_saved_song_operations set after_row = v_result where operation_id = p_operation_id;
  return v_result;
exception
  when unique_violation then
    raise exception using errcode = 'P0003', message = 'ADMIN_CREATE_IDEMPOTENCY_CONFLICT';
end;
$$;

revoke all on function public.admin_create_saved_song(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid
) from public, anon;
grant execute on function public.admin_create_saved_song(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid
) to authenticated;
commit;
