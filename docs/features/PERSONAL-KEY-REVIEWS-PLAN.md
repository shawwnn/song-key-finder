# Personal Key Reviews

## Agreed behavior

Songs contains recordings with at least one active Key Reviewer confirmation of the displayed key.
Each reviewer has a personal queue, including recordings confirmed by other reviewers. Own submissions
are excluded across explicitly matched posts.

Pending recordings with no confirmations appear first, followed by confirmed recordings. Each group
is ordered by when the review became pending. Matched posts share one entry. A confirmation, a new
correction, or an acknowledgment of a new suggestion while retaining an earlier correction completes
a personal review. A new suggestion from another person or a changed displayed key can reopen it.
Key Reviews also includes a Reviewed tab.

## Implementation rules

Follow the repository's 50/120 convention described in the
[YouTube analysis queue plan](./YOUTUBE-ANALYSIS-QUEUE-PLAN.md) and
[What's New bulletin plan](./WHATS-NEW-BULLETIN-PLAN.md).

- Split each implementation subphase into at most 50 changed lines, counting additions and deletions.
- Count source, tests, scripts, fixtures and migrations together. Keep source lines within 120 characters.
- Planning and summary documents may exceed 50 lines. Keep their lines within 120 characters.
- Review the actual diff and relevant checks before each local subphase commit.
- Write a summary for each major group with subphase commit IDs, verification evidence and risks.
- Commit that summary as an additional local commit before starting the next group.
- Pause at major group boundaries for the owner's direction. Hosted changes require separate approval.

## Group 1 — Review persistence and access

| Subphase | Scope | Exit check |
| --- | --- | --- |
| 1.1 | Review records and display change tracking | Records are private and bound to reviewers. |
| 1.2 | Backfill existing review activity | Existing confirmations remain available. |
| 1.3 | Independent review guard and completion helper | Matched own posts cannot be reviewed. |
| 1.4 | Record confirmation completion | Confirmation and review commit together. |
| 1.5 | Record correction completion | A reviewer can finish by suggesting a key. |
| 1.6 | Acknowledge a new suggestion | Own corrections cannot be confirmed. |
| 1.7 | Clear review state on revocation | Restored privileges require fresh review. |

Split each proposed subphase further if its measured diff exceeds the cap. Include database checks
in the relevant subphase. The migrations are split and committed locally. Database verification remains pending.
See the [Group 1 summary](./PERSONAL-KEY-REVIEWS-GROUP-1-SUMMARY.md).

## Group 2 — Personal queue reads

| Subphase | Scope | Exit check |
| --- | --- | --- |
| 2.1 | Classify pending and completed reviews | New suggestions and displayed key changes reopen reviews. |
| 2.2 | Group matched posts and exclude own submissions | One entry per recording remains. |
| 2.3 | Order and page the personal queue | Unconfirmed entries come first, then oldest pending reviews. |
| 2.4 | Expose reviewed history and search | Reviewer access and pagination are verified. |

Group 2 migrations are committed locally. See the [Group 2 summary](./PERSONAL-KEY-REVIEWS-GROUP-2-SUMMARY.md).
Database verification remains pending.

## Group 3 — Key Reviews interface

| Subphase | Scope | Exit check |
| --- | --- | --- |
| 3.1 | Read the personal queue contract | Loading and error states work. |
| 3.2 | Show confirmation status and queue order | Confirmed entries have a clear label. |
| 3.3 | Connect confirmation and correction actions | Successful actions refresh the queue. |
| 3.4 | Add acknowledgment and Reviewed tab | Completed and reopened reviews appear in the right view. |

Group 3 is committed locally. See the [Group 3 summary](./PERSONAL-KEY-REVIEWS-GROUP-3-SUMMARY.md).

## Group 4 — Songs and release preparation

| Subphase | Scope | Exit check |
| --- | --- | --- |
| 4.1 | Filter Songs by active displayed-key confirmation | Admin approval alone does not qualify. |
| 4.2 | Preserve access to personal submissions | Owners can manage pending posts. |
| 4.3 | Align correction and publication messages | Reviewer actions remain in Key Reviews. |
| 4.4 | Review integrated behavior and release notes | Local checks pass and deployment prerequisites are documented. |

The boundaries are estimates. Measure each diff and split further when necessary. No hosted migration
or deployment is included.

Group 4 is committed locally. See the [Group 4 summary](./PERSONAL-KEY-REVIEWS-GROUP-4-SUMMARY.md).
