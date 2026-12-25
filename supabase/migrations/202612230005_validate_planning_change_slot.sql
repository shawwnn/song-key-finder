begin;

drop policy "Members can record planning changes" on public.setlist_changes;

create policy "Members can record planning changes"
  on public.setlist_changes for insert to authenticated
  with check (
    change_kind = 'planning'
    and setlist_id in (select id from public.setlists)
    and changed_by = (select auth.uid())
    and (
      setlist_item_id is null or exists (
        select 1 from public.setlist_items as item
        where item.id = setlist_changes.setlist_item_id
          and item.setlist_id = setlist_changes.setlist_id
      )
    )
  );

commit;
