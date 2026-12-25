# Song uniqueness — phased delivery plan

Status: Groups A through D are complete locally. Review the [Group D checkpoint](./SONG-UNIQUENESS-GROUP-D-SUMMARY.md) before Phase 4. Hosted verification and owner review remain pending.

## Review rules

The [repertoire plan](./SONG-RECENCY-AND-REPERTOIRE-PLAN.md#draft-phase-gates) sets the working limits.

- Each numbered sub-phase gets its own reviewable diff, validation record and local commit.
- Cap each sub-phase at 50 changed code lines. Count additions plus deletions across source, tests, fixtures and migrations.
- Keep code lines within 120 characters. Track documentation separately.
- Check the actual diff before committing. Split a sub-phase before proceeding if it exceeds the cap. Avoid compressing code to fit.
- Run the relevant tests, typecheck and formatting checks. Record commands, results, limitations and the commit.
- Stop at each gate for review and owner approval before advancing. Hosted migrations and deployment require separate approval.

## Phase 0 — priority schema audit and design gate

| Gate | Deliverable | Exit check |
| --- | --- | --- |
| A.1–A.7 | Complete the [schema audit](./SONG-SCHEMA-AUDIT.md) and review approved fixes. | Verify effective permissions, data integrity and safe migration prerequisites. |
| 0.1 | Review the [identity design](./SONG-UNIQUENESS-DESIGN.md). | Confirm song/version grouping, missing fields, artist-only differences and same-service checks. |
| 0.2 | Review authorized test data and migration strategy. | Document collisions, reference preservation, rollback and safe handling of ambiguous rows. |

## Phase 1 — song uniqueness

| Sub-phase | Deliverable | Exit check |
| --- | --- | --- |
| 1.1 | Title normalization helper and focused tests. | Case and whitespace variants match for search; display titles remain intact. |
| 1.2 | YouTube video identity helper and tests, reusing existing validation. | Equivalent supported URLs identify the same video; unsafe URLs are rejected. |
| 1.3 | Shared song/version types and focused validation. | Title is required; key, video and artist are optional. |
| 1.4 | Additive version storage migration with access denied by default. | Existing tables remain usable; unauthorized access is denied. |
| 1.5 | Version read policies and grants. | Authorized reads work without exposing protected team data. |
| 1.6 | Backfill mapping for unambiguous existing entries. | Preserve slot values and IDs; report ambiguous records for review. |
| 1.7 | Approved per-song uniqueness constraints. | Complete matching versions cannot be duplicated; missing values follow the approved rule. |
| 1.8 | Protected database helpers for matching. | Match within the approved identity rules; helpers cannot be used to bypass access checks. |
| 1.9 | Atomic save operation for version, slot and repertoire membership. | Authorized save succeeds together; failure rolls back all writes. |
| 1.10 | Concurrency and retry coverage. | Parallel requests and retries reuse entries without creating unintended duplicates. |
| 1.11 | Same-service duplicate guard. | Reject the same song across slots using the approved identity rule. |
| 1.12 | Repository adapter for the protected save operation. | Client handles success and failure without confirming an unsaved slot. |
| 1.13 | Phase integration review. | Run local migration, authorization, focused tests, typecheck and build. Record actual results. |

Keep new database paths inaccessible to ordinary clients until their authorization is ready. Split any row further if its implementation and tests exceed the limit. A transactional operation must be safe at every exposed intermediate step.

## Phase 2 — matching and selection

| Sub-phase | Deliverable | Exit check |
| --- | --- | --- |
| 2.1 | Authorized match query and tests. | Return title matches and likely spelling suggestions. |
| 2.2 | Debounced search state. | Ignore stale responses and handle loading and errors. |
| 2.3 | Matching-song selection. | Title-only searches show choices without creating rows. |
| 2.4 | Exact-match reuse prompt. | Same title, key and video offers reuse. |
| 2.5 | Explicit new-song path. | Distinct compositions can share a title. |
| 2.6 | Latest team version preview data. | Show available leader, date, key and video from recorded history. |
| 2.7 | Previous-version browsing. | Older versions remain selectable. |
| 2.8 | Editable suggested details. | Saving edited details preserves history and makes the version reusable. |
| 2.9 | Combined song history. | Versions share history; distinct same-title songs do not. |
| 2.10 | Phase integration review. | Verify selection, creation, failure and history paths locally. |

## Phase 3 — UI polish

| Sub-phase | Deliverable | Exit check |
| --- | --- | --- |
| 3.1 | Song-title typography and responsive preview layout. | Titles are prominent and readable on small screens. |
| 3.2 | YouTube thumbnail and fallback. | Missing or unavailable thumbnails do not block selection. |
| 3.3 | YouTube link behavior. | Validated links open the video; device settings determine app or browser. |
| 3.4 | Keyboard, focus and accessible labels. | Search, selection, links and version browsing work by keyboard. |
| 3.5 | UI review. | Verify responsive, empty, loading, failure and success states. |

Leader-specific emphasis remains pending the attribution phase. Do not infer a version's singer from the posting account.

## Phase 4 — separate admin duplicate bulletin

| Sub-phase | Deliverable | Exit check |
| --- | --- | --- |
| 4.1 | Protected concern storage and access rules. | Only authorized admins can resolve concerns. |
| 4.2 | Duplicate detection and persistent concern creation. | Flag candidates without merging automatically. |
| 4.3 | Admin bulletin read view. | Show enough detail to compare entries. |
| 4.4 | Navbar exclamation SVG indicator. | Alert remains while unresolved and has an accessible label. |
| 4.5 | Admin “Not a duplicate” resolution. | Clear only the resolved concern and record the decision. |
| 4.6 | Protected merge operation and audit. | Preserve history and repertoire references atomically. |
| 4.7 | Merge confirmation UI. | Admin can review the impact before confirming. |
| 4.8 | Bulletin review. | Reading never clears an alert; unresolved counts persist across visits. |

No email or push service is planned. Design recovery and concurrency handling before exposing the merge operation.

## Phase 5 — optional dedicated song-leader attribution, last

| Sub-phase | Deliverable | Exit check |
| --- | --- | --- |
| 5.1 | Confirm the Song Leader definition and assignment behavior. | Keep section assignment and posting account distinct. |
| 5.2 | Optional attribution storage and protected access. | Missing attribution remains valid; no inferred backfill. |
| 5.3 | Optional roster selection and save. | Authorized users can set or clear attribution. |
| 5.4 | Leader display and emphasis. | Apply the agreed typography without changing identity silently. |
| 5.5 | Final integration review. | Verify optional fields, history, access and all earlier acceptance checks. |

## Execution notes

The sub-phases are proposed boundaries, not measured diffs. Split them further as needed before implementation. Do not mark a gate complete until its actual checks pass and the owner reviews the result. No production changes are authorized by this plan.

## Phase 0 review record

See the [Phase 0 review](./SONG-UNIQUENESS-PHASE-0-REVIEW.md) for findings, migration sequence, test-data checks and open gates.

## Audit priority

The [schema audit](./SONG-SCHEMA-AUDIT.md) is the first gate. Static review found risks in direct write paths and audit enforcement. Validate them in an authorized test database before uniqueness implementation.

## A-group checkpoint

See the [local recheck](./SONG-SCHEMA-AUDIT-A7.md). The protected setlist save and direct-write restrictions remain a release blocker for the uniqueness phase.

## Group checkpoint summaries

After each completed group, add a separate local commit documenting its commit sequence, dependencies, validation and remaining risks. The [Group A summary](./SONG-SCHEMA-AUDIT-GROUP-A-SUMMARY.md) is the first checkpoint.

## B-group checkpoint

The [Group B summary](./SONG-UNIQUENESS-GROUP-B-SUMMARY.md) connects the local identity, migration, protected write and client commits. Phase 2 selection and hosted verification remain pending.

## C-group checkpoint

The [Group C summary](./SONG-UNIQUENESS-GROUP-C-SUMMARY.md) connects the matching, history, selection and editing commits. Phase 3 UI polish and hosted verification remain pending.

## D-group checkpoint

The [Group D summary](./SONG-UNIQUENESS-GROUP-D-SUMMARY.md) connects the responsive previews, history navigation and accessibility commits. The admin bulletin remains a separate later feature.

## E-group checkpoint

The [Group E summary](./SONG-UNIQUENESS-GROUP-E-SUMMARY.md) connects the local admin bulletin commits and records verification limits. Owner review and hosted verification remain pending. Song-leader attribution stays in Phase 5.

## Phase 5 decision in progress

The owner clarified that a Song Leader is the singer assigned to a specific song for a particular week. The assignment belongs to the weekly setlist slot. Section leaders and posting accounts remain distinct.

The owner selected A. Suggest the section leader for each song and allow the user to edit or clear the optional Song Leader. When the section leader changes, update untouched suggestions only. Preserve manually selected or cleared Song Leaders. A different leader in another week uses the same Song Version, with the leader recorded on that week’s slot. Team members may edit Song Leaders on current and upcoming setlists. Past weeks require an admin correction. The Song Leader dropdown uses the current team’s singer roster, with an option to clear the selection. The song title is the largest text. Show the Song Leader in bold beneath it, followed by optional details and the video thumbnail. The owner confirmed the design. The [Group F breakout](./SONG-LEADER-GROUP-F-BREAKOUT.md) and [Group F summary](./SONG-LEADER-GROUP-F-SUMMARY.md) record local implementation and verification. Owner review and hosted verification remain pending.

## F-group checkpoint

The [Group F summary](./SONG-LEADER-GROUP-F-SUMMARY.md) connects the schema, protected saves, mobile selection, history and admin correction commits. Production release remains a separate approval.

## Final integration review

The [A–F integration review](./SONG-UNIQUENESS-INTEGRATION-REVIEW.md) passed locally after correcting personal recency
to use weekly Song Leader assignments. Hosted testing and release require separate approval.
