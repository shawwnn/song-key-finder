# Group C — matching and selection commit story

Group C completes the local Phase 2 implementation on `docs/song-identity-grilling`. The 65 commits below are followed by this checkpoint commit. Hosted migrations and deployment remain unapproved.

## How the work connected

The group began with title similarity and an authorized search. Exact titles rank first, followed by prefixes and likely spelling matches. Search provides suggestions only. A user still chooses a song or explicitly creates a distinct composition.

Team-scoped history supplies the latest recorded preview and older service entries. The section leader is shown as recorded context, without claiming that person sang the song. The client debounces searches, drops stale responses and clears results when the setlist changes.

The picker connects those results to editable key, video and artist fields. Exact title, key and video matches prompt for reuse. Existing details can be edited or cleared through the protected update operation. A new title with no exact match is rechecked on save so concurrent creation can reuse a single match. Explicit creation remains available for distinct same-title compositions.

The tests cover scoped history, unauthorized access, exact matching, selection, editing, retries and stale searches. Formatting and edge-case commits close the group.

## Commit sequence

| Commit | Subphase | Purpose |
| --- | --- | --- |
| `8e4c2e3` | C.1 | Add title similarity for suggestions. |
| `022bc86` | C.2 | Verify suggestion similarity. |
| `c9831bd` | C.3 | Scope selection reads to setlist team. |
| `bb6d883` | C.4 | Add authorized title and spelling search. |
| `d9d0553` | C.5 | Verify scoped matching and typo suggestions. |
| `334a8b3` | C.6 | Collect team-scoped song history. |
| `94d29a3` | C.7 | Expose paginated authorized song history. |
| `f46edc0` | C.8 | Return latest team previews in one request. |
| `61b97a8` | C.9 | Read roster leader references for history. |
| `342e815` | C.10 | Verify scoped history and previews. |
| `7586e14` | C.11 | Define song selection and history types. |
| `bce586b` | C.12 | Load scoped matches and previews. |
| `cbebc79` | C.13 | Load paginated song history. |
| `b6a2784` | C.14 | Verify selection repository mapping. |
| `bab79b1` | C.15 | Debounce searches and ignore stale responses. |
| `c3e7879` | C.16 | Verify debounce and stale response handling. |
| `7555da9` | C.17 | Display recorded version context. |
| `1e7d0e8` | C.18 | Show selectable song matches. |
| `4f49b1a` | C.19 | Manage paginated version history. |
| `1403070` | C.20 | Browse previous recorded versions. |
| `83bf0e7` | C.21 | Match exact title key and video for reuse. |
| `39cc4ff` | C.22 | Verify exact reuse matching. |
| `2ece17e` | C.23 | Load exact version identities. |
| `a6f2660` | C.24 | Validate editable selection details. |
| `29efaa4` | C.25 | Verify optional selection details. |
| `3154cf5` | C.26 | Provide optional editable version fields. |
| `a77f938` | C.27 | Track protected selection save state. |
| `e0f9c9e` | C.28 | Check exact versions before saving. |
| `5893cfb` | C.29 | Retain editable suggested version fields. |
| `f323dae` | C.30 | Coordinate selection review and save. |
| `316a31c` | C.31 | Prompt for exact version reuse. |
| `252547f` | C.32 | Toggle previous version browsing. |
| `bedaea6` | C.33 | Compose editable fields and reuse controls. |
| `0ac3801` | C.34 | Edit and review selected versions. |
| `69f9aa4` | C.35 | Present search and explicit creation choices. |
| `b1802c9` | C.36 | Compose song search and selection editor. |
| `19a3041` | C.37 | Persist selected song details through protected save. |
| `dc00dd4` | C.38 | Connect song picker to weekly setlist slots. |
| `757defd` | C.39 | Adapt protected save regression to song picker. |
| `4646f3d` | C.40 | Add song picker history fixture. |
| `9e229c1` | C.41 | Verify previous version editing and reuse. |
| `04a3198` | C.42 | Verify explicit exact version reuse. |
| `1b619d9` | C.43 | Manage edits to saved version details. |
| `7bfb18d` | C.44 | Provide editable saved key and link fields. |
| `ae5191b` | C.45 | Compose saved detail editor. |
| `48fde12` | C.46 | Persist saved detail changes through protected RPC. |
| `4ce5371` | C.47 | Connect editable saved details to weekly slots. |
| `2ed8a03` | C.48 | Verify saved detail editing and retry. |
| `308acc8` | C.49 | Format history row mapping. |
| `f773a93` | C.50 | Format selection repository queries. |
| `a964824` | C.51 | Format preview and exact-match adapters. |
| `e372958` | C.52 | Format match choices. |
| `c4f315a` | C.53 | Format history browser. |
| `7b61ea5` | C.54 | Format selection validation. |
| `965f460` | C.55 | Format selection validation tests. |
| `6381e13` | C.56 | Format repository tests. |
| `8d181fc` | C.57 | Format history state. |
| `b330a63` | C.58 | Format search state. |
| `7470249` | C.59 | Format stale search tests. |
| `ffdc5f3` | C.60 | Match single-character song titles exactly. |
| `936b95d` | C.61 | Scope search state and allow single-character titles. |
| `63dfe4f` | C.62 | Verify search state clears across teams. |
| `0167311` | C.63 | Recheck newly searched titles on concurrent save. |
| `1fee21d` | C.64 | Verify new titles retain server-side recheck. |
| `4231824` | C.65 | Distinguish matching versions of the same song. |

## Verification and limits

- `pnpm typecheck`, `pnpm test` and `pnpm build` passed. Vitest reported 47 files and 142 tests. The build warned about the client chunk exceeding 500 kB.
- All 20 SQL checks passed in separate rollback transactions after local PGlite migration replay with simulated authentication roles.
- Prettier passed for the new TypeScript files. The existing weekly page retains its unrelated formatting. `git diff --check` passed.
- Each subphase stayed within 50 changed code lines. The final added code lines are within 120 characters. Documentation is tracked separately.

## Remaining gates

- Verify real PostgreSQL concurrency, hosted schema and data, and browser behavior in an authorized test environment before release. The SQL replay used synthetic data.
- Search scans the catalog for spelling similarity and returns at most 50 matches. Review performance with actual catalog sizes. History is paginated in groups of 20.
- Exact matches with multiple versions of one song currently show a short version ID to distinguish them. Review that presentation with the owner.
- Phase 3 covers typography, thumbnails, YouTube app/browser behavior and accessibility polish. The admin bulletin and dedicated song-leader attribution remain later phases.
- No hosted changes or pushes were made. Review this checkpoint before starting Phase 3.
