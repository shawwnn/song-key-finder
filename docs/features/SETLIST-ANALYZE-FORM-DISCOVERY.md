# Setlist Analyze form discovery

Status — Discovery. Decisions through Q12 are approved. Review presentation and repeat handling remain open.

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

## Approved comparison scope

10. Analyze new slots with both a link and a typed key for comparison. Preserve the typed key.
11. Fetch YouTube title metadata when saving a link for comparison, even without Smart Fill.
    Identify its source in review.
12. Make completed comparisons available to authorized editors in the slot for 24 hours.

## Decisions for the next round

13. **Review entry point** — Show a Review suggestions action in the slot when results are ready,
    opening the modal on request? Recommend yes, so a result cannot interrupt another edit.
14. **Repeat submissions** — Run comparison when the link is first saved or changed, or on an
    explicit retry? Recommend yes. Saving unrelated edits should not consume provider quota.
15. **Failed comparison** — Keep the saved title and key if analysis fails and offer Try again
    after the queue's automatic retry policy? Recommend yes.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
