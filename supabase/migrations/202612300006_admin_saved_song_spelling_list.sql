create function public.admin_list_saved_songs_with_spelling()
returns table (
  id uuid, user_id uuid, owner_name text, owner_email text, song_title text, artist text,
  key_tonic text, mode text, source_url text, created_at timestamptz, updated_at timestamptz,
  title_spelling_override boolean
) language sql stable security definer set search_path = '' as $$
  select listed.*, saved.title_spelling_override
  from public.admin_list_saved_songs() as listed
  join public.saved_songs as saved on saved.id = listed.id
  order by listed.created_at desc, listed.id;
$$;
revoke all on function public.admin_list_saved_songs_with_spelling() from public, anon;
grant execute on function public.admin_list_saved_songs_with_spelling() to authenticated;
