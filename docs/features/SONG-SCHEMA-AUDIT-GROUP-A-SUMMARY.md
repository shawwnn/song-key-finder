# Group A — schema audit commit story

Group A completed its local audit and scoped remediation on `docs/song-identity-grilling`. The checkpoint covers 20 preceding commits from `60d63a4` through `b4a71ec`. This summary is the 21st group commit.

The opening commit also contains the broader uniqueness design and phase plan. It serves as the starting inventory for Group A.

## How the work connected

The team started with a schema inventory and replayed the migrations under simulated roles. That showed where permissions worked and where direct writes bypassed audit records. Synthetic collision checks exposed ambiguous titles, repeated slots and cross-team roster references.

The remediation review separated changes that could be made locally from work that depends on the future protected setlist save. The fixes then built an audited personal-save path before restricting direct cross-owner writes. Correction and roster safeguards followed. Finally, disposable SQL fixtures captured the important boundaries and the local replay verified the combined result.

## Commit sequence

| Commit | Gate | Purpose and connection |
| --- | --- | --- |
| `60d63a4` | A.1 / planning | Established the schema inventory, identity proposal and priority audit plan. |
| `0984e18` | A.2 | Replayed migrations with synthetic roles to verify effective permissions. |
| `0a25e04` | A.3 | Checked collisions and integrity using deliberately conflicting fixtures. |
| `551cabc` | A.4 | Tested correction and authorization paths, exposing fabricated audit values and cross-setlist links. |
| `c88c2f1` | A.5 | Set the local remediation order and rollback approach. |
| `2403013` | A.6.1 | Added a private operation claim helper for audited admin writes. |
| `d0db018` | A.6.2 | Used the helper to repair admin creation and replay. |
| `fb990bb` | A.6.3 | Used the same helper for admin updates and audit snapshots. |
| `6b79377` | A.6.4 | Restricted direct cross-owner writes after the audited paths worked. |
| `6d700b1` | A.6.5 | Required planning audit references to belong to the same setlist. |
| `6178784` | A.6.6 | Made detail corrections capture the actual prior value. |
| `52ed4ff` | A.6.7 | Applied the same audit principle to song and singer corrections. |
| `629ce6e` | A.6.8 | Validated roster assignments against the setlist team. |
| `0ed2c3a` | A.6.9 | Protected existing assignments when a roster member moves teams. |
| `7ca7a4f` | A.7.1 | Added a rollback-only fixture for repeatable checks. |
| `69cf9d6` | A.7.2 | Tested owner writes and direct cross-owner denial. |
| `ac54b49` | A.7.3 | Tested admin create, update, replay and audit records. |
| `bb98d51` | A.7.4 | Tested correction values against actual records. |
| `f67f094` | A.7.5 | Tested planning references and roster team boundaries. |
| `b4a71ec` | A.7 | Recorded the combined replay, code budgets and outstanding risks. |

## Checkpoint

- 20 commits preceded this summary. This summary adds one local checkpoint commit.
- A.1–A.7 were reviewed locally. A.6 used nine remediation sub-phases, and A.7 added five test sub-phases.
- All 37 migrations replayed in PGlite. Five SQL files, including the fixture, ran together and rolled back.
- The 14 new SQL files met the 50 changed-line and 120-character limits.
- Direct setlist and catalog writes still require the protected save path and coordinated client migration in Phase 1.
- Hosted schema drift, real-data collisions and PostgreSQL concurrency remain unverified. No hosted changes were made.

## Next dependency

Review the [Phase 1 design](./SONG-UNIQUENESS-DESIGN.md) and [delivery plan](./SONG-UNIQUENESS-PHASE-PLAN.md). Phase 1 must preserve the audit fixes and close the remaining direct-write path before rollout. The [A.7 report](./SONG-SCHEMA-AUDIT-A7.md) records the verification limits.
