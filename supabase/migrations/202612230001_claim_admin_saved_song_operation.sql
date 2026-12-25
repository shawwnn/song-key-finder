begin;

create function private.claim_admin_saved_song_operation(
  p_operation uuid, p_song uuid, p_target uuid, p_action text, p_hash text
) returns jsonb language plpgsql set search_path = '' as $$
declare
  v_existing public.admin_saved_song_operations;
  v_before public.saved_songs;
  v_target uuid := p_target;
begin
  if not private.is_saved_song_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_FORBIDDEN';
  end if;
  select * into v_existing from public.admin_saved_song_operations where operation_id = p_operation;
  if not found and p_action = 'update' then
    select * into v_before from public.saved_songs where id = p_song for update;
    if not found then raise exception using errcode = 'P0002', message = 'SAVED_SONG_NOT_FOUND'; end if;
    v_target := v_before.user_id;
  end if;
  if v_existing.operation_id is null then
    insert into public.admin_saved_song_operations
      (operation_id, admin_user_id, saved_song_id, target_user_id, action, request_hash, before_row)
    values (p_operation, auth.uid(), p_song, v_target, p_action, p_hash,
      case when p_action = 'update' then to_jsonb(v_before) else null end)
    on conflict (operation_id) do nothing;
    if found then return null; end if;
    select * into v_existing from public.admin_saved_song_operations where operation_id = p_operation;
  end if;
  if v_existing.admin_user_id is distinct from auth.uid()
    or v_existing.action is distinct from p_action
    or v_existing.saved_song_id is distinct from p_song
    or v_existing.request_hash is distinct from p_hash
    or (p_target is not null and v_existing.target_user_id is distinct from p_target) then
    raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
  end if;
  if v_existing.after_row is null then
    raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
  end if;
  return v_existing.after_row;
end;
$$;

revoke all on function private.claim_admin_saved_song_operation(uuid, uuid, uuid, text, text)
  from public, anon, authenticated;
commit;
