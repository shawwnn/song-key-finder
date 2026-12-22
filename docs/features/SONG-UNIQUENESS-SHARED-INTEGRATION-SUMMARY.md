# Song uniqueness integration summary

## Result

The local release branch `codex/song-identity-release` combines the song feature with the current shared setlist editor.
The owner selected shared editing for approved accounts, with song safeguards enforced through the existing Express server.
The original feature branch remains available. The approved hosted database migration was verified.
The [production rollout record](./SONG-UNIQUENESS-PRODUCTION-ROLLOUT.md) tracks deployment evidence.

The merge commit `2f70dee` brought in `origin/main` at `354756e`. The following subphase commits build on that merge.
Earlier feature decisions and their commit stories are in the [phase records](./SONG-UNIQUENESS-PHASE-PLAN.md).

## Shared reads

The approved-account server path supplies search, previews, history, version matching and the singer roster. The client uses one authenticated interface for these reads.

These 7 commits connect the work in order.

- `c92b951` Allow verified server to read shared song tools
- `a505384` Validate shared song read operations
- `c697e67` Proxy validated song reads through approved accounts
- `c7c1600` Add authenticated shared song client
- `2949176` Read song matches and previews through server
- `2d58271` Read song history through verified access
- `e11a8a8` Route version and leader reads through server

## Atomic writes

The database checks the actor and service week before resolving a version. Slot writes, leader changes and audit entries share the same transaction and confirmation rules.

These 9 commits connect the work in order.

- `c66bfde` Validate shared setlist editing weeks and actors
- `20d1640` Audit shared song changes and restore audit fields
- `fabb974` Resolve shared song versions safely
- `9027d8a` Apply shared song versions with audit records
- `b0b4f27` Verify shared slot and leader audit writes
- `ffdede1` Save shared songs with conflict and confirmation checks
- `b239e1c` Verify shared save and duplicate protection
- `0b515f1` Guard shared song leader updates
- `0f04353` Verify shared leader conflict and audit

## Application access

Express validates write requests and supplies the verified actor. Slot identities and navigation keep the selected service connected to its song history.

These 8 commits connect the work in order.

- `15ead62` Open shared service editor for duplicate corrections
- `7df79d3` Validate shared song write requests
- `520fe74` Expose verified shared song writes through Express
- `c18af6c` Verify shared write authorization and actor identity
- `2997b4b` Expose slot identity and leader in shared setlists
- `e1b4be2` Add authenticated shared song write client
- `5828d7a` Preserve selected service through song history navigation
- `24772ad` Restore song admin and history routes alongside shared services

## Editor integration

The editor connects selection, history, leader controls and thumbnails. Swaps move whole slots so their versions and leaders stay together.

These 12 commits connect the work in order.

- `ce1a89c` Handle shared song save confirmations
- `07dddd8` Show shared song confirmation dialog
- `6ccd8fd` Manage shared leader edits and conflicts
- `99e13d3` Add shared song leader editor
- `7fb525c` Add shared song selection adapter
- `7afc459` Reuse recorded versions in shared services
- `3797ada` Present shared song slots and thumbnails
- `ab329b1` Swap shared slots without losing identities
- `fbeefbd` Verify shared slot swap and stale detection
- `0e17a44` Route swaps through identity-preserving SQL and block raw song writes
- `38ec0ea` Exercise shared edit validation with supported fields
- `f3df03e` Connect shared song slots to the weekly editor

## Editor recovery and tests

Unsaved song searches survive rollover as copyable drafts. Updated tests cover field switching, rollover and a failed save followed by retry.

These 7 commits connect the work in order.

- `59f0859` Preserve song search drafts across service rollover
- `e3b8573` Exercise key edit confirmation in the weekly editor
- `e258698` Preserve independent field drafts in the weekly editor
- `930c85d` Verify rollover and historical editing with song pickers
- `450c13d` Retire obsolete saved-detail interaction coverage
- `8dca2a1` Connect weekly save tests to the shared song API
- `fa3677d` Verify failed shared song saves can be retried

## Permissions and removal

Legacy direct writes are closed. Removal checks the slot and version, records its changes and asks for confirmation when required. Concurrent saves and merges are tested.

These 11 commits connect the work in order.

- `68a4b17` Revoke direct legacy song writes
- `9e30840` Run legacy database implementation checks as owner
- `2b30783` Remove shared slots with identity checks and audit history
- `85ceef5` Verify shared slot removal and audit
- `691db47` Expose verified shared slot removal through the server
- `e120bd6` Add shared song removal confirmation
- `55a261e` Connect protected removal to setlist slots
- `16e35cf` Reject all legacy song edits on the generic endpoint
- `7bdac6a` Verify direct audit writes remain forbidden
- `312f7dd` Exercise concurrent shared saves and stale conflicts
- `dcec818` Guard shared saves during concurrent merges

## REST and read-only history

Local GoTrue and PostgREST checks exercise the verified server-only write boundary. Read-only weeks can open history without changing a version. Focused interface tests cover history and removal.

These 5 commits connect the work in order.

- `c720ff7` Exercise shared song workflows over local REST
- `e634c9d` Keep history available without edit controls for read-only weeks
- `a20786b` Keep integration lines within the review limit
- `f9c6ab0` Verify read-only song history navigation
- `d0c2559` Verify shared removal confirmation and retry

## Verification

Type checking, the full Vitest suite, the production build, the security scan and whitespace checks passed locally.
All 130 migrations applied to disposable PostgreSQL. The song SQL suite passed 49 checks and both concurrency tests.
The existing shared edit, rollover and archived-date SQL suites also passed.
Local GoTrue and PostgREST checks passed for access, saves, stale conflicts, leader changes, removal, merge and audit.
Production schema and access checks passed. Hosted OAuth and physical phone handoff remain unverified.
See the [release checklist](./SONG-UNIQUENESS-RELEASE-CHECKLIST.md).

The summary commit records this story. The release checklist and documentation index are updated in a following commit.

## Production migration correction

The protected production snapshot exposed legacy audit fields during rehearsal. Commit `798e95a`
preserves those fields in the constraint. Commit `def6d9e` adds an upgrade regression check.
The corrected transaction passed rehearsal and production verification.
