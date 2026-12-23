# Setlist Analyze form discovery

Status — Discovery. The decisions below are open. No interface changes are approved by this record.

## Goal

Bring the useful Analyze and Smart Fill controls into setlist song editing while preserving
the shared song identity and the service's own key. Keep the existing queue behavior.

## Existing behavior

- The setlist editor already has a song picker, optional key and YouTube link fields, and
  an artist field under additional details. Queue status and Analyze appear in the slot details.
- Analyze uses the shared queue. Smart Fill retrieves YouTube title and author metadata in
  the saved-key dialog. The YouTube author may be a channel name rather than a recording artist.
- The [queue plan](./YOUTUBE-ANALYSIS-QUEUE-PLAN.md) already approves automatic analysis for
  authorized editors adding a link without a key. Manual keys are protected, and links lock
  during processing. Results are checked against the current slot and permissions.

## Decisions for this round

1. **Editor placement** — Reuse the existing Add/Edit Song flow or introduce a separate
   expandable editor in each slot? Recommend reusing Add/Edit Song and keeping status in the slot.
2. **Smart Fill** — Should metadata fill the unsaved draft, with confirmation before replacing
   typed values? Recommend this, preserving a selected Catalog Song's title and requiring the
   normal song selection and save flow for shared changes.
3. **When analysis starts** — Should automatic analysis begin after saving the slot, or should
   the editor also offer a preview before saving? Recommend saving first for automatic analysis,
   using the existing permission and stale-result checks. A draft preview would need a separate
   decision about ownership and applying the result.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
