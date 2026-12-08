create or replace function public.current_user_is_saved_song_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_saved_song_admin();
$$;

revoke all on function public.current_user_is_saved_song_admin() from public, anon;
grant execute on function public.current_user_is_saved_song_admin() to authenticated;

create or replace function public.admin_update_saved_song(
  p_operation_id uuid,
  p_saved_song_id uuid,
  p_request_hash text,
  p_song_title text,
  p_artist text,
  p_key_tonic text,
  p_mode text,
  p_source_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_operation public.admin_saved_song_operations;
  before_row public.saved_songs;
  after_row public.saved_songs;
begin
  if not (select private.is_saved_song_admin()) then
    raise exception using errcode = '42501', message = 'ADMIN_FORBIDDEN';
  end if;

  select * into existing_operation
  from public.admin_saved_song_operations
  where operation_id = p_operation_id;

  if found then
    if existing_operation.action <> 'update'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return coalesce(existing_operation.after_row, existing_operation.before_row);
  end if;

  select * into before_row
  from public.saved_songs
  where id = p_saved_song_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'SAVED_SONG_NOT_FOUND';
  end if;

  insert into public.admin_saved_song_operations (
    operation_id,
    admin_user_id,
    saved_song_id,
    target_user_id,
    action,
    request_hash,
    before_row
  )
  values (
    p_operation_id,
    (select auth.uid()),
    before_row.id,
    before_row.user_id,
    'update',
    p_request_hash,
    to_jsonb(before_row)
  )
  on conflict (operation_id) do nothing;

  if not found then
    select * into existing_operation
    from public.admin_saved_song_operations
    where operation_id = p_operation_id;

    if existing_operation.action <> 'update'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return coalesce(existing_operation.after_row, existing_operation.before_row);
  end if;

  update public.saved_songs
  set song_title = p_song_title,
      artist = p_artist,
      key_tonic = p_key_tonic,
      mode = p_mode,
      source_url = p_source_url
  where id = p_saved_song_id
  returning * into after_row;

  update public.admin_saved_song_operations
  set after_row = to_jsonb(after_row)
  where operation_id = p_operation_id;

  return to_jsonb(after_row);
end;
$$;

revoke all on function public.admin_update_saved_song(uuid, uuid, text, text, text, text, text, text)
  from public, anon;
grant execute on function public.admin_update_saved_song(uuid, uuid, text, text, text, text, text, text)
  to authenticated;

create or replace function public.admin_delete_saved_song(
  p_operation_id uuid,
  p_saved_song_id uuid,
  p_request_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_operation public.admin_saved_song_operations;
  before_row public.saved_songs;
begin
  if not (select private.is_saved_song_admin()) then
    raise exception using errcode = '42501', message = 'ADMIN_FORBIDDEN';
  end if;

  select * into existing_operation
  from public.admin_saved_song_operations
  where operation_id = p_operation_id;

  if found then
    if existing_operation.action <> 'delete'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return jsonb_build_object('deleted', true, 'replayed', true);
  end if;

  select * into before_row
  from public.saved_songs
  where id = p_saved_song_id;

  if not found then
    raise exception using errcode = 'P0002', message = 'SAVED_SONG_NOT_FOUND';
  end if;

  insert into public.admin_saved_song_operations (
    operation_id,
    admin_user_id,
    saved_song_id,
    target_user_id,
    action,
    request_hash,
    before_row
  )
  values (
    p_operation_id,
    (select auth.uid()),
    before_row.id,
    before_row.user_id,
    'delete',
    p_request_hash,
    to_jsonb(before_row)
  )
  on conflict (operation_id) do nothing;

  if not found then
    select * into existing_operation
    from public.admin_saved_song_operations
    where operation_id = p_operation_id;

    if existing_operation.action <> 'delete'
      or existing_operation.saved_song_id <> p_saved_song_id
      or existing_operation.request_hash <> p_request_hash then
      raise exception using errcode = 'P0001', message = 'ADMIN_OPERATION_CONFLICT';
    end if;
    return jsonb_build_object('deleted', true, 'replayed', true);
  end if;

  delete from public.saved_songs
  where id = p_saved_song_id;

  return jsonb_build_object('deleted', true, 'replayed', false);
end;
$$;

revoke all on function public.admin_delete_saved_song(uuid, uuid, text) from public, anon;
grant execute on function public.admin_delete_saved_song(uuid, uuid, text) to authenticated;
