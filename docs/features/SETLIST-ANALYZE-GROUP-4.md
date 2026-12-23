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

Pending implementation. After all acceptance checks pass, replace this section with the
narrative for the group's additional local summary commit.

Explain how Smart Fill feeds the existing picker, how authorized comparisons reach the
review dialog, and how apply, cancel and status handling preserve the editor's draft. Connect
the accessibility and regression checks to the finished mobile and desktop experience.

List every subphase commit ID in order with its contribution and connection to the next step.
Record verification commands and results, remaining risks, and the next group or release gate.
