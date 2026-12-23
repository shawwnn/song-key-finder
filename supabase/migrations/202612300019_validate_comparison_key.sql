create function private.setlist_comparison_key_valid(p_result jsonb, p_key text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_key ~ '^[A-G](#|b)? (Major|Minor)$', false) and exists (
    select 1 from jsonb_array_elements(
      jsonb_build_array(p_result->'key') || case when jsonb_typeof(p_result->'alternatives') = 'array'
        then p_result->'alternatives' else '[]'::jsonb end
    ) as candidate
    where (candidate->>'tonic') || ' ' || (candidate->>'mode') = p_key
  );
$$;
revoke all on function private.setlist_comparison_key_valid(jsonb, text) from public, anon, authenticated;
