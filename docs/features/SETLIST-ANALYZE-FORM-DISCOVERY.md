# Setlist Analyze form discovery

Status — Discovery. The first round is approved. The second round needs clarification on conflicts.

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

## Second round

4. **Smart Fill and matching** — Smart Fill copies the YouTube title and author into draft
   fields. Reuse the existing song picker search for that title and offer Create a new song.
   The owner supports this direction and asked how to avoid added complexity.
5. **Conflicting results** — The owner requested a review modal when the detected title or key
   differs from the entered value. Show the actual values and let the editor choose what to keep.
   The source of the title is YouTube metadata and the key comes from analysis. The exact
   trigger and per-field choices remain open. The current queue accepts empty keys only.
6. **Artist metadata** — Preserve the existing ability to fetch the YouTube author as an
   editable artist suggestion. The author may be a channel name.

## Decisions for the next round

7. **Comparison trigger** — After a saved link changes, should analysis run for comparison even
   when a key is already entered? Recommend yes, keeping the entered key until the editor chooses.
   This extends the current queue behavior and needs permission and stale-result checks.
8. **Review choices** — Should the modal show entered and detected values for each differing
   field, allowing independent choices for title and key? Recommend yes. Hide it when values
   agree and keep the entered values if the editor dismisses it.
9. **Shared title** — If a suggested title differs from the selected Catalog Song, should accepting
   it open the existing picker with that title for review? Recommend yes. Renaming the shared
   Catalog Song should remain a separate explicit action.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
