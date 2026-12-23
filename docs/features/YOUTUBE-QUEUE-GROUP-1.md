# Group 1 — Architecture and queue processing

Status — Group 1 implementation complete. See the [group summary](./YOUTUBE-QUEUE-GROUP-1-SUMMARY.md).

## Phase 1 — Architecture and contracts

Compare durable storage and execution options on Render and Supabase. Record the
recommended approach, viable alternative, cost, permissions and recovery behavior. Obtain
owner approval before adding persistent queue storage or a background job system.
See the [storage and execution decision](./YOUTUBE-QUEUE-ARCHITECTURE-DECISION.md).

The following are proposed code subphases. Each is a separate local commit, with at most
50 changed source lines including tests and a maximum source line width of 120 characters.
Split a subphase further if the change cannot be reviewed safely within that limit.

| Subphase | Deliverable | Likely files | Review criteria |
| --- | --- | --- | --- |
| 1.1 | Define queue states and entry identifiers | shared/ | States distinguish waiting, processing and terminal outcomes. |
| 1.2 | Define request validation | shared/, server/ | Invalid URLs and excess input are rejected. |
| 1.3 | Define ownership and result responses | shared/ | Private provider identifiers never appear in responses. |

## Phase 2 — Queue and provider integration

| Subphase | Deliverable | Likely files | Review criteria |
| --- | --- | --- | --- |
| 2.1 | Add the approved storage schema | supabase/migrations/ | Ownership and expiry are enforced. |
| 2.2 | Add atomic capacity admission | server/analysis/ or approved SQL | Concurrent requests cannot exceed ten spots. |
| 2.3 | Add ordered claim of one entry | server/analysis/ or approved SQL | Only one entry can be claimed globally. |
| 2.4 | Connect provider submission | server/analysis/, server/providers/ | Store provider identifiers privately and handle uncertain submissions. |
| 2.5 | Connect status and result retrieval | server/analysis/, server/providers/ | Completion releases the active slot safely. |
| 2.6 | Schedule one temporary failure retry | server/analysis/ | Retry after the initial pass and respect provider backoff. |
| 2.7 | Recover interrupted claims | server/analysis/ | Restart recovery avoids duplicate provider submissions. |
| 2.8 | Expose authorized queue operations | server/routes/, server/index.ts | Owners and authorized setlist users receive only permitted data. |
| 2.9 | Enforce result expiry | server/analysis/ or approved SQL | Temporary results expire 24 hours after completion. |

These entries are proposed boundaries. Add smaller subphases for validation, permissions
and tests when needed to keep each change within the source limit. Keep the final ordering
aligned with the approved architecture.

## Progress record

| Subphase | Local commit | Evidence |
| --- | --- | --- |
| 1.1 | bcb0070 | Shared entry states added. Typecheck passed. |
| 1.2 | 5aadeda | URL validation added. Eight focused tests and typecheck passed. |
| 1.3 | dba629a | Scoped activity response types added. Typecheck passed. |

The owner approved Supabase storage and Express processing. The opt-in routes and processor
are connected. See the group summary for later commits and verification.

## Group completion

Review global capacity, sequential execution, retry fairness, restart recovery, access
isolation and expiry. Record actual checks and the local commit IDs in the group summary.
Make one additional summary commit before pausing at the next major group.
