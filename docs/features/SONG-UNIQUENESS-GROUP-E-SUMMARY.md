# Group E — Admin duplicate bulletin

Group E implements Phase 4 locally on `docs/song-identity-grilling`. The 82 subphase commits below follow the [owner decisions](./SONG-UNIQUENESS-GROUP-E-DESIGN.md). This checkpoint records the work for owner review.

## How the commits connect

E.1–E.13 preserve archived IDs, detect same-title pairs and keep archived songs out of normal selection. Identity fingerprints let a dismissed pair reopen when its identifying details change. The backfill flags existing pairs for review.

E.14–E.22 add admin authorization, persistent counts, impact previews and dismissal. A deterministic snapshot binds confirmation to the records reviewed. Catalog locks coordinate saves and merges.

E.23–E.36 move versions, setlist slots and repertoire memberships in a guarded transaction. The source is archived and the original records are retained in the audit. Same-service conflicts block merging. Recovery requests preserve a review trail and require separate manual correction.

E.37–E.62 connect the protected RPCs to the admin dashboard, navigation indicator, comparison, confirmation and history. Opening the bulletin leaves the alert active. The mobile menu also signals unresolved concerns.

E.63–E.82 verify the interaction guards, connect existing audited correction forms, synchronize snapshot writes and include service context in stale-preview checks. The comparison reuses responsive YouTube thumbnails and validated links.

## Commit sequence

| Commit | Subphase | Purpose |
| --- | --- | --- |
| `e9e2226` | E.1 | Retain archived song identities. |
| `7181fc1` | E.2 | Store persistent duplicate concerns. |
| `eb5f45b` | E.3 | Retain protected duplicate resolution audit. |
| `bee621a` | E.4 | Fingerprint identifying details for dismissed pairs. |
| `48397d6` | E.5 | Refresh and reopen changed duplicate pairs. |
| `6a35089` | E.6 | Detect duplicate concerns on identity changes. |
| `a62eaee` | E.7 | Flag existing same-title pairs locally. |
| `94320cc` | E.8 | Guard references to archived songs. |
| `2376726` | E.9 | Protect version slot and repertoire references. |
| `4634a08` | E.10 | Serialize setlist saves with catalog merges. |
| `13a5c8a` | E.11 | Exclude archived songs from save resolution. |
| `b2585bf` | E.12 | Exclude archived songs from selection search. |
| `080d104` | E.13 | Exclude archived versions from reuse matches. |
| `327e5a6` | E.14 | Centralize admin authorization for bulletin. |
| `c776c60` | E.15 | Expose paginated admin bulletin reads. |
| `33dea8c` | E.16 | Expose unresolved count to admins. |
| `c340d5f` | E.17 | Snapshot merge references for reviewed recovery. |
| `6f45749` | E.18 | Preview global merge impact for admins. |
| `2650159` | E.19 | Record reviewed not-duplicate decisions. |
| `4b8ed26` | E.20 | Make merge snapshots deterministic. |
| `4cb06d7` | E.21 | Bind merge confirmation to reviewed impact. |
| `59ee241` | E.22 | Serialize repertoire removal with merges. |
| `6048254` | E.23 | Preserve all source versions under the survivor. |
| `d50d548` | E.24 | Remap setlist slots while preserving their IDs. |
| `fd27b58` | E.25 | Consolidate team repertoire memberships. |
| `6be7d0c` | E.26 | Archive source and audit resolved concerns. |
| `a0122d1` | E.27 | Merge global song references in one guarded transaction. |
| `3ea2096` | E.28 | Verify admin-only dismissal and reopening. |
| `605a53c` | E.29 | Block merges with same-service conflicts. |
| `56db568` | E.30 | Verify global merge and recovery snapshots. |
| `83be11d` | E.31 | Include global team and legacy-video impact in preview. |
| `3fd4bef` | E.32 | Retain manual recovery requests. |
| `acebef7` | E.33 | Request reviewed recovery without automatic undo. |
| `56852ec` | E.34 | Expose paginated admin resolution history. |
| `d4a507f` | E.35 | Expose protected recovery snapshots to admins. |
| `966ad7a` | E.36 | Verify protected recovery requests. |
| `799f121` | E.37 | Define admin bulletin data contracts. |
| `115563a` | E.38 | Centralize safe bulletin requests. |
| `f2b76a3` | E.39 | Connect bulletin review and actions. |
| `2fc2b0f` | E.40 | Connect protected audit and recovery requests. |
| `a67cc6f` | E.41 | Refresh admin bulletin count on focus and changes. |
| `2d464c0` | E.42 | Show unresolved admin bulletin in navigation. |
| `962b124` | E.43 | Manage bulletin pagination and preview state. |
| `3516c08` | E.44 | Display safe video references. |
| `3f94025` | E.45 | Display song versions for comparison. |
| `dda1ba1` | E.46 | Show global service impact and conflicts. |
| `f5aea69` | E.47 | Manage explicit admin resolution actions. |
| `0ddb35c` | E.48 | Identify invalid video source songs in preview. |
| `b93df48` | E.49 | Require explicit global merge confirmation. |
| `ab1a38b` | E.50 | Provide admin resolution choices. |
| `75cb833` | E.51 | Enforce preview-based resolution guards. |
| `ca0af4d` | E.52 | Select the surviving song explicitly. |
| `0d52e61` | E.53 | Compose the global song comparison. |
| `84bcc63` | E.54 | List paginated open concerns. |
| `a4c8df1` | E.55 | Connect bulletin list and comparison. |
| `f5b682c` | E.56 | Inspect protected audit snapshots. |
| `6aa0bb0` | E.57 | Request reviewed recovery from audit entries. |
| `8cb3550` | E.58 | Browse paginated resolution history. |
| `dbf5c33` | E.59 | Add protected bulletin and history page. |
| `24e4503` | E.60 | Register admin bulletin route. |
| `f9c159c` | E.61 | Link bulletin from admin dashboard. |
| `09af6b0` | E.62 | Import audit snapshot component. |
| `f0f5c1e` | E.63 | Add deterministic bulletin preview fixture. |
| `cc18f9c` | E.64 | Verify survivor selection and confirmation. |
| `2a9de86` | E.65 | Cover conflict and video merge guards. |
| `9b7c7c2` | E.66 | Clarify bulletin access states. |
| `c79e5c9` | E.67 | Verify admin indicator refresh and access. |
| `5d4373e` | E.68 | Reuse audited service correction form. |
| `ac87f47` | E.69 | List conflicting services for correction. |
| `4c27c59` | E.70 | Connect conflict corrections to comparison. |
| `e4996bb` | E.71 | Refresh impact after service corrections. |
| `be2f7c7` | E.72 | Enforce bulletin page admin access. |
| `2ac5882` | E.73 | Include invalid video service locations. |
| `c235e3e` | E.74 | Type video correction locations. |
| `80ee7f5` | E.75 | Offer audited video reference corrections. |
| `47d4cb5` | E.76 | Connect video corrections to preview. |
| `628165a` | E.77 | Synchronize all merge snapshot writes. |
| `e75bfce` | E.78 | Wrap merge test fixture line. |
| `83acc52` | E.79 | Include service context in merge snapshot. |
| `2e48b5c` | E.80 | Reject changed service context in merge preview. |
| `8905b4f` | E.81 | Validate bulletin video destinations consistently. |
| `a812ac0` | E.82 | Show responsive video thumbnails in admin comparison. |

## Verification and limits

- `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm security:scan` passed. Vitest reported 53 files and 152 tests.
- All 26 SQL regression scripts passed after local PGlite migration replay with simulated authentication roles and isolated rollback fixtures. The separate backfill check passed.
- `git diff --check` passed. Subphases were limited to 50 changed code lines. The final code uses lines of at most 120 characters.
- The build reported a client chunk above 500 kB and npm environment configuration warnings.
- Real multi-session PostgreSQL concurrency, hosted migrations, production data and mobile browser behavior remain unverified. No hosted changes or pushes were made.
- Owner review remains open. Phase 5 song-leader attribution is separate and has not started.
