# Setlist Analyze form discovery

Related work is tracked in [Queue error handling discovery](./YOUTUBE-QUEUE-ERROR-HANDLING-DISCOVERY.md).

Status — Discovery. Q27 and Q29 are approved. Q28 adds a title formatting requirement.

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

## Approved review behavior

13. Show Review suggestions in the slot and open the modal on request.
14. Compare when a link is first saved or changed, or on explicit retry. Unrelated edits do not
    resubmit analysis.
15. Preserve the saved title and key on final failure and offer Try again. The queue handles
    eligible automatic retries first.

## Current retry behavior

- Submission responses 429 and 503 and a provider-reported expired analysis can schedule
  one new attempt. The queue prioritizes waiting initial entries and respects provider backoff.
- Polling errors and rate limits generally recheck the same provider job. They do not submit
  another job. Polling stops after two hours from the initial start.
- Unsupported sources, invalid results and unconfirmed submissions can fail without an automatic
  resubmission. An uncertain submission may already have reached the provider.
- The existing queue allows manual Retry on failed entries. Setlist comparison with a nonempty
  key requires a new path because the current setlist enqueue operation requires an empty key.

## Approved failure presentation

16. Warn before a manual retry if an unconfirmed submission may already exist.
17. Show Unsupported video, explain the reason when known, and offer Edit link. Use Try again
    for temporary failures.

The provider adapter reads an error message for HTTP 400, 404 and 415, but the queue currently
replaces it with a generic message. A future change must map reliable reasons to safe user-facing
text. An HTTP status alone does not establish whether a video is private, blocked or unavailable.

## Decision for the next round

18. **Unknown reason** — If the provider gives no reliable reason, say it could not explain why
    the video is unsupported and offer Edit link? Recommend yes. Avoid guessing a cause.

## Approved review application

25. Keep selections in a draft until Apply choices. Cancel preserves saved values. Recheck
    the current slot when applying.
26. Show available alternative key estimates as options alongside the entered and primary key.
    Label all estimates clearly.

## Review and title decisions

27. Treat enharmonic keys such as C# major and Db major as equivalent for conflict detection.
    Preserve the entered spelling.
28. The owner requests title case for manually typed and Smart Fill titles in the backend,
    with major words capitalized and ordinary prepositions in lowercase. Exact rules and scope
    need confirmation. Compare titles without case or excess whitespace and preserve meaningful
    words such as Live or Acoustic.
29. If another editor changes the slot during review, refresh the comparison and explain the
    change before applying. Discard results for a changed link and compare the new link normally.

## Decisions for the next round

30. **Title scope** — Apply formatting to new or edited setlist titles only, or also personal
    saved-song titles? Recommend starting with setlist titles and leaving existing catalog titles
    unchanged unless explicitly edited.
31. **Title rules** — Capitalize the first and last words and major words. Lowercase common
    articles, conjunctions and prepositions in between. Preserve known proper names and acronyms.
    Recommend this rule, with an override for names whose spelling cannot be inferred.
32. **Preview** — Show the formatted title before saving and allow an explicit spelling override?
    Recommend yes. The backend should enforce the agreed formatting rules and exceptions.

## Verification to plan after decisions

Cover mobile and desktop editing, metadata lookup failure and replacement consent, existing
song selection, manual Service Keys, changed links, permissions and queue capacity. Check that
the Analyze page keeps its current behavior. Record owner decisions before implementing.
