# Setlist Analyze form discovery

Status — Discovery. Decisions through Q9 are approved. Review timing and result access remain open.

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

## Approved conflict review decisions

7. After a saved link changes, analyze for comparison even when a key exists. Preserve the
   entered key until the editor chooses. This extends the current empty-key queue behavior.
8. Show actual entered and detected values in the modal. Allow independent title and key
   choices for differing fields. Hide the modal when values agree and preserve inputs on dismiss.
9. If the suggested title differs from a selected Catalog Song, accepting it opens the existing
   picker for review. Renaming a shared Catalog Song remains a separate explicit action.

## Decisions for the next round

10. **New slots** — Should saving a new slot with both a link and a typed key also run a
    comparison? Recommend yes, preserving the typed key until review.
11. **Title lookup** — Should saving a link fetch YouTube metadata automatically for
    comparison even if Smart Fill was not pressed? Recommend yes, and show its source in review.
12. **Review availability** — If the editor leaves before analysis finishes, should authorized
    editors find the pending comparison in the slot for the existing 24-hour result window?
    Recommend yes, with a fresh comparison available after expiry.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
