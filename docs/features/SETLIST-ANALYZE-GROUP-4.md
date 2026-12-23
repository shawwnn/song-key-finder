# Group 4 — Setlist experience

Likely files include `client/components/song-selection/`, `client/components/weekly-setlist/`,
`client/analysis/use-setlist-analysis.ts` and `client/analysis/queue-api.ts`.
Reuse the existing picker and dialog primitives. Add focused component tests beside the changes.

## Phase 8 — Smart Fill

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 8.1 | Extract reusable metadata lookup state for the song editor | Loading and failures preserve the draft. |
| 8.2 | Add Smart Fill to the existing Add/Edit Song flow | Typed title and artist require replacement consent. |
| 8.3 | Feed suggested titles into the existing song search | Existing matches and Create a new song remain explicit choices. |
| 8.4 | Test lookup, cancellation and selected catalog songs | No shared title is changed by a lookup. |
| 8.5 | Label the YouTube author suggestion in the editor | The editable artist field does not claim a channel is a verified artist. |

## Phase 9 — Review

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 9.1 | Add typed comparison requests in `client/analysis/` | Restore authorized results on refresh; handle expiry and errors. |
| 9.2 | Trigger comparison after a saved new or changed link | Unrelated edits do not resubmit; explicit retry remains available. |
| 9.3 | Add Review suggestions to the slot status | No automatic modal interrupts editing. |
| 9.4 | Add the review modal with independent title and key choices | Show actual source values and available labeled alternatives. |
| 9.5 | Connect Apply choices and Cancel to the authorized operation | Cancel preserves data; changed slots require renewed review. |
| 9.6 | Connect title selection to the existing picker | Existing catalog identity is protected and key choices remain drafts. |
| 9.7 | Test review, concurrent edits and keyboard interaction | Mobile and desktop work with accessible focus and clear errors. |
| 9.8 | Present retry, unsupported and uncertain states | Edit link for unsupported videos; warn before uncertain retries. |
| 9.9 | Test busy, failed and partial metadata states | Saved values survive; successful keys remain available. |

## Group review

Verify the existing Analyze page and personal Saved Songs still work. Check queue status,
permissions, title overrides, reduced motion and mobile layouts. Record evidence and risks
in the group summary before starting release verification.

## Completion summary

Group 4 is complete locally under the approved discovery. Smart Fill previews the YouTube
title and author and asks before replacing typed values. Suggested titles enter the existing
song search, with an explicit new-song choice. Draft details survive the return to search.

The slot shows progress and offers review when actual values differ. The dialog keeps title
and key choices independent. Applying rechecks the current snapshot. A title choice opens
the audited picker with draft details and the reviewed slot version. A key-only choice uses
the authorized write path. Open edits block review handoffs so drafts remain intact. Failed
jobs offer appropriate recovery, and a link stays locked after processing starts, including
while it waits to retry.

The local commits connect the experience in this order.

- `c8ff00a` adds cancellable metadata lookup for Smart Fill.
- `e56a034` tests cancellation and lookup state.
- `4c99680` preserves drafts when returning to search.
- `e213d35` previews fetched values and requests replacement consent.
- `b665cf2` verifies consent and source labels.
- `52a38d3` connects Smart Fill to the existing search.
- `75aee0a` checks draft preservation through that handoff.
- `360440c` compares titles and enharmonic keys.
- `70fa0cb` tests equivalent and distinct values.
- `74e13dc` requests comparison after a saved link changes.
- `281f5a0` checks that unrelated edits do not submit again.
- `a068170` restores authorized comparisons in the setlist state.
- `66843a7` lets slot details wrap around visible status.
- `0916e06` shares the link editor across queue states.
- `94810c6` places progress beside the corresponding slot.
- `ccbfd7f` prepares independent choices and snapshot checks.
- `016a8ff` renders the accessible choices.
- `112e17b` verifies that the actual source values appear.
- `9896a2e` rechecks and applies the reviewed values.
- `98fbed8` checks conflicts and confirmation.
- `ae625f9` manages draft choices and concurrent changes.
- `a88598c` puts those choices in the review dialog.
- `ec4441b` carries the reviewed slot identity into selection.
- `c5f09f1` seeds the picker with reviewed draft details.
- `c1b9216` preserves the reviewed version through selection.
- `9413c09` opens the existing audited picker for title choices.
- `4c19bbe` connects the picker and key application to the slot.
- `26acece` checks cancellation and title handoff.
- `0229ac1` explains unsupported and uncertain failures.
- `85bba19` verifies the safe recovery actions.
- `a30b3a9` lets the link editor open on request.
- `86fb1df` connects failure actions to editing and retry.
- `d9441e9` checks the unsupported-link handoff.
- `c9c8fba` moves keyboard focus to the title picker.
- `5e5d2d6` keeps idle controls inside slot details.
- `c55a0df` adds the friendly capacity dialog.
- `241c895` verifies capacity does not automatically retry.
- `4d35a76` keeps links locked once processing has begun.
- `0dbced7` checks the retrying link lock.
- `8f15f01` protects open edits from review handoffs.
- `502fe33` checks changed and expired review dialogs and confirmation.
- `5d87504` verifies draft tracking and partial metadata.

### Verification and limits

`pnpm test` passed 113 files and 334 tests. `pnpm typecheck` and `pnpm build` passed.
The build reports a large client chunk warning. An isolated PGlite runtime applied 161
migrations and passed the queue, setlist comparison, title and saved-song SQL checks.
Local fixture previews in the in-app browser showed the review dialog at 390 and 1280
pixels. Escape dismissed it and returned focus to the review button.

The browser preview used fixture data. Hosted Supabase and live provider behavior remain
unverified. No production migration, push or deployment occurred. Group 5 covers integrated
verification and rollout preparation. Production changes still require owner approval.
