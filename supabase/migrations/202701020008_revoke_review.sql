begin;

create function private.community_clear_revoked_reviews() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.active and not new.active then
    delete from private.community_reviews where reviewer_id = new.user_id;
  end if;
  return new;
end;
$$;
create trigger community_reviewer_revoked after update of active on private.community_reviewers
for each row execute function private.community_clear_revoked_reviews();
revoke all on function private.community_clear_revoked_reviews() from public, anon, authenticated;

commit;
