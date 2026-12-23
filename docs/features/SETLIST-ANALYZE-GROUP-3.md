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

Group 3 is complete locally. The existing queue now carries private setlist comparisons. A
snapshot binds each result to its saved slot and link. Current edit access is checked on reads
and writes. A manual key stays in place until an editor chooses a stored estimate. An originally
empty key can still be filled automatically when the slot and permissions remain unchanged.

The commits build that behavior in order.

- `014589d` distinguishes setlist jobs and preserves their purpose after slot deletion.
- `4e39508` gives those jobs a private snapshot.
- `85b852d` adds independent metadata state to the same job.
- `e85597f` permits metadata writes only under a live lease.
- `3b4233c` checks current team and date permissions.
- `ddfbe29` captures the slot, song, key and link that those checks protect.
- `5130fed` resets waiting work safely when its link changes.
- `36bcb3c` admits authorized snapshots and reuses matching work.
- `50108a7` checks admission, deduplication and refresh.
- `85e7118` checks the shared ten-slot limit and reuse at capacity.
- `a88e7bf` adds a current-access read with a 24-hour expiry.
- `325674a` checks expiry, revoked access and legacy upgrades.
- `4081dcf` removes private comparisons from personal activity.
- `4994051` prevents a changed link from reaching the provider under an old snapshot.
- `bc5aff4` verifies that claim guard.
- `3650900` adds bounded, fixed-origin YouTube metadata lookup.
- `becd48f` checks invalid URLs, timeouts and oversized replies.
- `715939d` guards automatic keys with the current snapshot and access policy.
- `28a03c2` checks the empty-key path and its audit entry.
- `5dfccce` preserves privacy for jobs created by the older enqueue path.
- `5f48bbd` defines the client comparison values and adds their queue fields.
- `17bd06d` stores metadata under the existing lease.
- `c776ddc` captures it during polling without interrupting key analysis.
- `6ee8f7b` checks that lookup and storage failures remain independent.
- `e304728` validates choices against the stored primary and alternative keys.
- `49aff3e` applies a reviewed key through the existing audited write path.
- `d31f7ef` checks saved choices, audit records and stale drafts.
- `7a88663` checks expired results, changed links and revoked access.
- `fba6607` projects only authorized comparison values for the client.
- `8551c77` checks that provider and lease credentials stay private.
- `96cb9d1` connects the setlist route to the authorized enqueue and read functions.
- `34431b8` validates review requests and calls the atomic apply function.
- `4c15492` exposes the operation to authenticated editors.
- `5546360` checks invalid requests and permission failures.
- `4df477a` makes comparison reads and choices available to the client.
- `77b7f6d` verifies metadata lease enforcement.
- `38853ae` checks that later edits and revoked access prevent automatic keys.
- `4c25e31` lets a title suggestion open the existing audited song picker.
- `7f60d0f` checks that the suggested search remains editable.
- `d32657d` fixes the runtime import used while Vite loads its configuration.

### Verification and limits

`pnpm test` passed 100 files and 307 tests. `pnpm typecheck` and `pnpm build` passed.
The first build exposed an unresolved runtime alias, fixed in `d32657d`. The focused route
tests passed after that fix. The build still reports the existing large client chunk warning.

An isolated PGlite runtime applied 159 migrations and passed the queue, account, mixed,
recovery, setlist comparison, title and saved-song SQL checks. It provides PostgreSQL
coverage with a local auth bootstrap. Hosted Supabase behavior and live provider responses
remain unverified. No production migration, push or deployment occurred.

The legacy application can still expose its own setlist jobs in personal activity until the
updated server is deployed. Review migration and application ordering before rollout. Group 4
will connect Smart Fill and the review UI to these contracts. The approved discovery covers
that work. Any new product decision still needs owner review.
