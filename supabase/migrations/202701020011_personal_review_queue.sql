begin;

create function public.list_personal_key_reviews(p_search text, p_offset integer, p_history boolean)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not private.community_is_reviewer() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  if p_offset is null or p_offset < 0 or p_offset > 100000 or p_history is null
    or char_length(coalesce(p_search, '')) > 100 then
    raise exception 'Invalid review query' using errcode = '22023';
  end if;
  with page as (
    select * from private.community_classify_reviews(p_search) where pending <> p_history
    order by case when not p_history then (confirmations > 0)::integer end,
      case when not p_history then pending_at end asc,
      case when p_history then reviewed_at end desc, id
    limit 21 offset p_offset
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'post', jsonb_build_object('id', id, 'poster_id', poster_id, 'title', title,
      'artist', artist, 'source_url', source_url, 'created_at', created_at),
    'summary', private.community_summary(id) || jsonb_build_object('needsReview', pending),
    'pendingAt', pending_at, 'reviewedAt', reviewed_at
  ) order by case when not p_history then (confirmations > 0)::integer end,
    case when not p_history then pending_at end asc,
    case when p_history then reviewed_at end desc, id), '[]'::jsonb)
  into result from page;
  return result;
end;
$$;

revoke all on function public.list_personal_key_reviews(text, integer, boolean) from public, anon;
grant execute on function public.list_personal_key_reviews(text, integer, boolean) to authenticated;

commit;
