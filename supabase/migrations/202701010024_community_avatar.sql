begin;
create function private.community_avatar(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'name', case when i.identity_data ->> 'full_name' not like '%@%'
      then left(i.identity_data ->> 'full_name', 120) end,
    'photo', case when i.identity_data ->> 'picture' ~ '^https://([a-zA-Z0-9-]+\.)*googleusercontent\.com/'
      then i.identity_data ->> 'picture' end,
    'initial', upper(left(u.email, 1))
  )
  from auth.users u left join lateral (
    select identity_data from auth.identities where user_id = u.id and provider = 'google' limit 1
  ) i on true where u.id = p_user;
$$;
revoke all on function private.community_avatar(uuid) from public, anon, authenticated;
commit;
