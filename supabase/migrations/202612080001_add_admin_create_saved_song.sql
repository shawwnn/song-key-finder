alter table public.admin_saved_song_operations
  drop constraint if exists admin_saved_song_operations_action_check;

alter table public.admin_saved_song_operations
  add constraint admin_saved_song_operations_action_check
  check (action in ('create', 'update', 'delete'));

create or replace function public.admin_create_saved_song(
  p_operation_id uuid,
  p_saved_song_id uuid,
  p_target_user_id uuid,
  p_request_hash text,
  p_song_title text,
  p_artist text,
  p_key_tonic text,
  p_mode text,
  p_source_url text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_operation public.admin_saved_song_operations;
  after_row public.saved_songs;
begin
  if not (select private.is_saved_song_admin()) then
    raise exception using errcode = '42501', message = 'ADMIN_FORBIDDEN';
  end if;

  select * into existing_operation
  from public.admin_saved_song_operations
  where operation_id = p_operation_id;

  if found then
    if existing_operation.action <> 'create'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.target_user_id <> p_target_user_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return existing_operation.after_row;
  end if;

  insert into public.admin_saved_song_operations (
    operation_id,
    admin_user_id,
    saved_song_id,
    target_user_id,
    action,
    request_hash
  )
  values (
    p_operation_id,
    (select auth.uid()),
    p_saved_song_id,
    p_target_user_id,
    'create',
    p_request_hash
  )
  on conflict (operation_id) do nothing;

  if not found then
    select * into existing_operation
    from public.admin_saved_song_operations
    where operation_id = p_operation_id;

    if existing_operation.action <> 'create'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.target_user_id <> p_target_user_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return existing_operation.after_row;
  end if;

  insert into public.saved_songs (
    id,
    user_id,
    song_title,
    artist,
    key_tonic,
    mode,
    source_url,
    idempotency_key
  )
  values (
    p_saved_song_id,
    p_target_user_id,
    p_song_title,
    p_artist,
    p_key_tonic,
    p_mode,
    p_source_url,
    p_idempotency_key
  )
  returning * into after_row;

  update public.admin_saved_song_operations
  set after_row = to_jsonb(after_row)
  where operation_id = p_operation_id;

  return to_jsonb(after_row);
exception
  when unique_violation then
    raise exception using
      errcode = 'P0003',
      message = 'ADMIN_CREATE_IDEMPOTENCY_CONFLICT';
end;
$$;

revoke all on function public.admin_create_saved_song(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid
) from public, anon;
grant execute on function public.admin_create_saved_song(
  uuid, uuid, uuid, text, text, text, text, text, text, uuid
) to authenticated;
