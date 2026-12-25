create function public.admin_dismiss_song_duplicate(p_concern uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.song_duplicate_concerns;
begin
  perform private.require_song_admin();
  perform pg_advisory_xact_lock(260026, 1);
  select * into c from public.song_duplicate_concerns where id = p_concern for update;
  if not found then raise exception 'Concern not found'; end if;
  if c.status = 'dismissed' then return; end if;
  if c.status <> 'pending' then raise exception 'Concern already resolved'; end if;
  update public.song_duplicate_concerns set status = 'dismissed', resolved_at = now(), resolved_by = auth.uid(),
    fingerprint_a = private.song_identity_fingerprint(c.song_a),
    fingerprint_b = private.song_identity_fingerprint(c.song_b) where id = c.id;
  insert into public.song_duplicate_audit(concern_id, action, actor_id, snapshot)
    values (c.id, 'dismissed', auth.uid(), jsonb_build_object('song_a', c.song_a, 'song_b', c.song_b,
      'fingerprint_a', private.song_identity_fingerprint(c.song_a),
      'fingerprint_b', private.song_identity_fingerprint(c.song_b)));
end;
$$;
revoke all on function public.admin_dismiss_song_duplicate(uuid) from public, anon;
grant execute on function public.admin_dismiss_song_duplicate(uuid) to authenticated;
