create or replace function public.admin_list_saved_songs()
returns table (
  id uuid,
  user_id uuid,
  owner_name text,
  owner_email text,
  song_title text,
  artist text,
  key_tonic text,
  mode text,
  source_url text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    saved.id,
    saved.user_id,
    coalesce(
      nullif(users.raw_user_meta_data ->> 'full_name', ''),
      nullif(users.raw_user_meta_data ->> 'name', '')
    ) as owner_name,
    users.email as owner_email,
    saved.song_title,
    saved.artist,
    saved.key_tonic,
    saved.mode,
    saved.source_url,
    saved.created_at,
    saved.updated_at
  from public.saved_songs as saved
  left join auth.users as users on users.id = saved.user_id
  where (select private.is_saved_song_admin())
  order by saved.created_at desc, saved.id;
$$;

revoke all on function public.admin_list_saved_songs() from public, anon;
grant execute on function public.admin_list_saved_songs() to authenticated;
