begin;
create function private.community_confirmation_deleted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.community_recalculate(old.recording_id);
  return old;
end;
$$;
revoke all on function private.community_confirmation_deleted() from public, anon, authenticated;
create trigger community_confirmation_deleted after delete on private.community_confirmations
  for each row execute function private.community_confirmation_deleted();
commit;
