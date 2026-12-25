# Group F — Song Leader commit story

Group F implements the [approved breakout](./SONG-LEADER-GROUP-F-BREAKOUT.md) locally on `docs/song-identity-grilling`. The 68 subphase commits below are followed by this separate checkpoint commit.

## How the work connected

F.1 added a nullable roster reference and a suggestion/manual source on the weekly slot. Team checks protect slot writes, roster moves and setlist team changes. Existing slots retain unknown attribution.

F.2 resolves section suggestions against the team's roster. The protected save keeps the song and leader in one transaction, and retries preserve the saved choice. Section changes refresh only suggestions. Manual selections and clears survive. Admin corrections write an audit entry.

F.3 connects the roster read, mobile selector and protected save/edit calls. The draft carries the leader choice independently of song/version identity. Existing slots can be edited for current and upcoming services.

F.4 adds protected history reads, displays the assigned leader beneath the prominent song title, and provides a paginated admin correction page for past slots. The history still labels the section leader separately.

F.5 checks database integrity, access, rollback and version stability alongside the application tests. A regression expectation was updated for the additional integrity guard. A 121-character test line was wrapped in F.5.1b.

## Commit sequence

| Commit | Subphase | Purpose |
| --- | --- | --- |
| `c406892` | F.1.1 | Add optional weekly slot leader reference. |
| `8d8cc59` | F.1.2 | Distinguish suggestions and manual clears. |
| `b441d6d` | F.1.3 | Validate slot leader team. |
| `b3362a5` | F.1.4a | Guard roster moves for slot leaders. |
| `b5d259a` | F.1.4b | Guard setlist team moves for slot leaders. |
| `0645283` | F.1.5 | Distinguish song leader correction audits. |
| `b7224cd` | F.1.6 | Verify leader team integrity. |
| `b027116` | F.1.7 | Verify direct leader writes remain protected. |
| `12a6b32` | F.2.1 | Resolve unambiguous team section suggestions. |
| `8850c4b` | F.2.2 | Suggest leaders only on new slots. |
| `0e1d3d1` | F.2.3a | Centralize validated slot leader changes. |
| `c5c2f74` | F.2.3b | Save song and leader atomically. |
| `4d42302` | F.2.4 | Allow authorized slot leader edits. |
| `d6106d6` | F.2.5 | Refresh only untouched leader suggestions. |
| `b8e1f3f` | F.2.6 | Audit admin song leader corrections. |
| `9958459` | F.2.7a | Verify atomic save and manual clear retry. |
| `b2e5f5d` | F.2.7b | Verify suggestion refresh and legacy preservation. |
| `32e9209` | F.2.7c | Verify audited admin corrections. |
| `611cf0b` | F.2.7d | Verify slot edit permissions. |
| `b3b3919` | F.3.1a | Expose team-scoped leader choices. |
| `f1e5287` | F.3.1b | Define granular leader choice types. |
| `7f22844` | F.3.1c | Connect roster reads and protected leader edits. |
| `29283a9` | F.3.1d | Expose slot leader in client types. |
| `d340855` | F.3.1e | Carry leader choice with song selection. |
| `b3bc7bd` | F.3.1f | Read stored slot leader alongside setlist. |
| `df7a4d9` | F.3.4a | Send leader choice with protected song save. |
| `41bb066` | F.3.2a | Load scoped singer options with cancellation. |
| `2ae4d53` | F.3.2b | Preserve manual clear in leader choices. |
| `c46dc3a` | F.3.2c | Add optional mobile leader dropdown. |
| `686bb7b` | F.3.3 | Integrate optional leader draft with song editor. |
| `1fcd53a` | F.3.4b | Pass section context to song editor. |
| `2d9d9bf` | F.3.4c | Connect weekly slot leader selection to saves. |
| `c5d0502` | F.3.4d | Manage saved leader edits and errors. |
| `6d780c7` | F.3.4e | Add saved slot leader editor. |
| `7297246` | F.4.3a | Emphasize assigned leaders beneath titles. |
| `3944fcd` | F.3.4f | Identify editable service dates. |
| `fa28976` | F.4.3b | Display and edit weekly slot leaders. |
| `af732da` | F.4.1a | Join assigned leaders into team history. |
| `747d1bb` | F.4.1b | Expose protected leader history. |
| `a2e3c82` | F.4.1c | Expose protected leader previews. |
| `4c1c1e5` | F.4.2a | Map assigned leaders separately from section leaders. |
| `d75443a` | F.4.2b | Consume protected leader history and previews. |
| `bd6a30a` | F.4.3c | Emphasize weekly leader in song history. |
| `98345e5` | F.4.4a | Expose protected historical leader corrections. |
| `13e2559` | F.4.4b | Connect protected historical correction adapter. |
| `2689b24` | F.4.4c | Manage admin correction state. |
| `b6e04c2` | F.4.4d | Add historical leader correction form. |
| `9f995f8` | F.4.4e | Show expandable historical correction rows. |
| `2ec32f1` | F.4.4f | Paginate historical leader corrections. |
| `c85bea2` | F.4.4g | Protect historical correction page. |
| `0990d07` | F.4.4h | Register historical leader correction route. |
| `59b6451` | F.4.4i | Link historical leader corrections from admin. |
| `b179f8f` | F.4.4j | Track roster loading before correction. |
| `5e24b4a` | F.4.4k | Disable corrections until roster is loaded. |
| `53ade7a` | F.4.4l | Avoid reserved SQL output name. |
| `3f34251` | F.4.4m | Map historical slot position. |
| `e27f611` | F.4.2c | Expect protected leader history RPC. |
| `e1cfc6e` | F.2.5a | Clear legacy section accounts on roster assignment. |
| `73b534f` | F.3.5 | Cover mobile leader choice and clearing. |
| `1c0e6fc` | F.4.5a | Verify independent and scoped leader history. |
| `c95c3ee` | F.4.5b | Verify admin history access. |
| `d85e53d` | F.2.7e | Verify failed leader saves roll back. |
| `245ac8d` | F.5.1a | Accept either roster integrity guard. |
| `f12c5ab` | F.3.5b | Verify selected leader accompanies song save. |
| `b7476dd` | F.5.1b | Wrap rollback assertion. |
| `3a3fc31` | F.5.1c | Preserve manual leaders without creating versions. |
| `241b3e5` | F.4.4n | Close corrected history row after saving. |
| `4040dc1` | F.4.5c | Verify historical correction form. |

## Verification and remaining gates

- `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm security:scan` passed. Vitest reported 56 files and 155 tests.
- All 37 SQL checks passed after local PGlite migration replay with simulated authentication and rollback fixtures. The separate legacy backfill check passed.
- `git diff --check` passed. Each code subphase stayed within 50 changed lines. The final changed code is within 120 characters per line.
- The build reported a client chunk above 500 kB and npm environment configuration warnings.
- Real multi-session PostgreSQL concurrency, hosted migrations and mobile-device behavior remain unverified. No hosted changes, pushes or deployments were made.
- Owner review remains open before release.
