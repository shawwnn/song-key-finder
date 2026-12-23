# Setlist Analyze form discovery

Status — Discovery. The first round is approved. Implementation planning awaits the remaining decisions.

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

## Approved decisions

1. Reuse the existing Add/Edit Song flow and keep status in the slot.
2. Smart Fill populates the unsaved draft and asks before replacing typed values. Preserve
   existing Catalog Songs and use the normal selection and save flow for shared changes.
3. Save the slot first, then automatically analyze if its key is empty. No draft preview is planned.

## Decisions for the next round

4. **New song matching** — When Smart Fill supplies a title, should it search the catalog and
   show matches before creating a song? Recommend yes, with an explicit choice to create new.
5. **Changed recording** — When a saved link changes, should an estimated key be cleared and
   analyzed again? Recommend yes, while preserving a manually entered Service Key.
6. **Artist metadata** — YouTube may return a channel name. Should it be an editable artist
   suggestion? Recommend yes, with a note that it comes from the channel.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
