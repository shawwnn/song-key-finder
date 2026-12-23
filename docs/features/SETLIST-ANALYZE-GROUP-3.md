# Group 3 — Comparison service

## Phase 6 — Storage and access

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 6.1 | Add a setlist comparison purpose to the existing queue schema | Existing entries retain their behavior. |
| 6.2 | Add snapshot fields for slot, link, title and key to the queue | Snapshots are private and expire with the entry. |
| 6.3 | Add private title metadata fields and storage operations | Lookup failure can be recorded independently of key results. |
| 6.4 | Extend authorized setlist enqueue RPC to capture the snapshot | A saved link with a manual key is eligible; no key is overwritten. |
| 6.5 | Add deduplication and stale-link checks to enqueue | Repeated saves do not create duplicate work. |
| 6.6 | Test admission, permissions and capacity in isolated SQL | Unauthorized editors and the eleventh active entry are rejected. |
| 6.7 | Restrict comparison reads to current authorized setlist editors | Personal activity cannot reveal revoked setlist access. |
| 6.8 | Test read permissions, expiry and legacy queue entries | No private provider IDs or expired suggestions are exposed. |

## Phase 7 — Metadata and results

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 7.1 | Add a server metadata adapter using the fixed YouTube oEmbed origin | Validate the video ID, bound time and response size, and reject redirects. |
| 7.2 | Test metadata success, timeout and invalid responses | A title lookup failure does not fail key analysis. |
| 7.3 | Connect metadata capture to the leased queue step | Store the source title once; never hold a database transaction across a network call. |
| 7.4 | Guard automatic key application by purpose and snapshot | Only an originally empty, still-empty key can be filled automatically. |
| 7.5 | Test key application and stale snapshots | Existing manual keys and changed links remain untouched. |
| 7.6 | Expose authorized comparison values and expiry through the setlist route | Clients receive actual entered and detected values, with safe error codes. |
| 7.7 | Add an atomic review application operation | Validate editor, slot, link, current values, expiry and selected stored estimates. |
| 7.8 | Test review conflicts and permission revocation | Stale or unauthorized choices cannot write data. |
| 7.9 | Connect review to the existing song selection and audit flow | A different title opens selection; no shared song is silently renamed. |
| 7.10 | Test application and existing queue behavior | Audit changes correctly and preserve the original empty-key flow. |

## Group review

Review schema compatibility and rollback before any migration is applied. The existing queue
holds suggestions for 24 hours. Store metadata and snapshots privately. Review the provider
quota impact and verify no automatic resubmission follows an uncertain provider response.
Record actual subphase commits and verification in the group summary.

## Contract notes

Likely files include `supabase/migrations/`, `supabase/tests/`, `shared/analysis-queue.ts`,
`server/analysis/setlist-queue-repository.ts`, `server/analysis/queue-processor.ts` and
`server/routes/analysis-queue-setlist.ts`. Add focused tests beside the changed server modules.

- Recheck the existing setlist edit policy, including date and team restrictions, on every read
  and apply. A former editor must not recover suggestions through the personal activity list.
- Preserve automatic filling of an originally empty, still-empty key. Comparison of a typed key
  never overwrites it automatically. Store the snapshot needed to detect later changes.
- Apply selected keys through the audited setlist write path. A title choice goes through the
  existing song picker and its confirmation flow. Never rename a shared Catalog Song implicitly.
- Recheck permissions, slot identity, URL, current values and expiry when applying choices.
  A changed link invalidates the old comparison. Avoid duplicate jobs for the same saved link.

## Completion summary

Pending implementation. After all acceptance checks pass, replace this section with the
narrative for the group's additional local summary commit.

Explain how queue snapshots and access checks protect comparisons, how metadata and key
results reach authorized editors, and how atomic application handles stale slots. Connect the
permission, expiry and existing empty-key tests to those guarantees.

List every subphase commit ID in order with its contribution and connection to the next step.
Record verification commands and results, remaining risks, and the next group or release gate.
