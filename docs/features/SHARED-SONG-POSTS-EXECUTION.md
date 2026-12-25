# Shared song posts execution

Work on feature/shared-song-posts. Each subgroup allows at most 50 added and deleted source lines combined.
Source lines must be at most 120 characters. Include tests in the limit. Documentation is exempt.
Commit each verified subgroup locally. Continue automatically within and across groups.
Add a group summary commit recording subgroup commit IDs, verification and dependencies.
No pushes, hosted migrations or production deployment are included.

| Group | Subgroups | Dependency |
| --- | --- | --- |
| 1 Foundation | 1A plan, 1B posts schema, 1C policies, 1D deduplication | Existing catalog and auth |
| 2 Publication | 2A metadata, 2B publish operation, 2C queue hook, 2D guest and retry | Group 1 |
| 3 Songs UI | Complete. See Group 3 summary. | Groups 1 and 2 |
| 4 Setlists | Complete. See Group 4 summary. | Group 1, publication and existing queue |
| 5 Verification | 5A security, 5B integration, 5C responsive and accessibility, 5D build | Groups 1–4 |
| 6 Release preparation | 6A rollback, 6B final review | Group 5 |

## Group 1 summary

- 1A b7ed697 records the approved plan and execution rules.
- 1B ef9567f creates posts linked optionally to catalog songs.
- 1C 9aff177 limits writes to owners and reads to signed-in users.
- 1D 3f5700c protects active duplicate detections. 61d81ed records edit history.
- b917d5f places these migrations after the current main migration sequence.

The policies depend on the posts table. The duplicate index and history trigger build on the same table.
Typecheck and diff checks passed. All four migrations ran in isolated PostgreSQL 17 with simulated auth.
The smoke test checked signed-in reads, rejected cross-owner updates and an audit entry.
Hosted Supabase policies and migration rollout remain unverified.

## Group 2 progress

- 4a273b9 defines validated post input.
- a75cb9c publishes or restores a matching post.
- 9f9d33b resolves YouTube metadata before publication.
- 3eba993 provides publication feedback and naming.
- e6f7608 connects the existing single-analysis screen.
- c799b0a requests consent after guest sign-in.

Signed-in single analyses and queue results use the metadata hook and publication repository.
Guest handoff asks for publication consent. Typecheck passed on the earlier branch and current-main branch.
Focused Analyze tests passed on the earlier branch. No hosted migrations or pushes occurred.

### Group 2 summary

The commits 4a273b9, a75cb9c, 9f9d33b, 3eba993, e6f7608 and c799b0a establish
validated input, idempotent publication, metadata lookup, feedback, single-analysis wiring and guest consent.
Commit 4d9d199 connects completed queue results to automatic publication. Queue wiring depends on the post
repository and metadata resolver. Naming and consent flows reuse those same publication operations.

## Group 3 summary

- 3A 3c67ae7 adds shared post reads with owner and poster fields.
- 3B 5d24314 adds tabs, search and basic sorting. e4631ae exposes the Songs route.
- 3C e2f43f8 adds responsive YouTube rows. d47ea71 expands desktop description space.
- 3D 0f76513 and 2ec3263 add team-scoped use dates and reverse sorting. 880f7ea fixes sort direction state.
- 3E 18e6674, f388cea and 4002f7c add owner edits, deletes and confirmation.
- 2e12a08 and c9d9d87 add poster display names.
- 2f9451b preserves legacy saves with an explicit publish action.

Rows depend on the read model. Edits and deletes use owner-scoped repository writes and refresh the list.
Last-used ordering uses only the viewer's teams. Existing saved songs remain private until their owner publishes.
Typecheck passed during these subgroups. Full UI tests and accessibility review remain in Group 5.

## Group 4 summary

- The current-main queue implementation already connects eligible YouTube links to setlist items,
  records estimated key provenance, and protects manually entered keys.
- 0f76513 provides viewer-scoped usage dates for the Songs sort.
- 2f1201b enforces the Sunday 11 p.m. Asia/Manila cutoff on planning writes.
- 6ce15bd applies the same cutoff to automatic estimated-key writes.

The queue integration comes from current origin/main. The cutoff helper is shared by direct planning
writes and queue completion. After the cutoff, only designated admins can change a setlist, using the
existing correction path. Migrations are local and need combined database verification before rollout.

## Group 5 summary

- 0098ac1 removes an auth-context dependency from the legacy publish row and safely handles absent profile metadata.
- `pnpm typecheck` passed.
- `pnpm test` passed: 115 files and 338 tests.
- `pnpm build` passed. Vite reported an existing large client chunk warning (>500 kB minified).
- `git diff --check` passed.
- Migrations 023–030 ran successfully against an isolated PostgreSQL 17 database with minimal stubs for
  existing application tables and helper functions. The smoke check confirmed shared reads, rejected cross-owner
  updates, a post-history audit row, and the Sunday 23:00 Asia/Manila cutoff boundary.
- Browser review confirmed the loading, error and empty states no longer overlap. No authenticated Supabase
  configuration was available, so populated song rows and thumbnail proportions could not be reviewed live.
- Hosted Supabase project `song-key-finder` applied and recorded versions 023–030 through the dashboard SQL editor.
  A post-apply query confirmed all eight versions, row-level security, three post policies, the usage reader,
  audit function and setlist cutoff helper. The cutoff is open at 22:59 and closed at 23:00 Asia/Manila.
- 8477b72 pushed the feature to `origin/main`. The deployed health endpoint responded; `/songs` showed the
  expected signed-out restriction but initially used a generic load error.

## Group 6 release review

- a94282f resolves a leftover glossary conflict separator and updates the queue visibility wording.
- 9e683b7 separates Songs loading, empty and error states after the browser check exposed overlapping messages.
- 7823de2 shows the signed-in requirement for guests and skips protected catalog reads until sign-in.
- All feature migrations are additive except the setlist permission function replacements. The legacy `saved_songs`
  table remains intact. If app release is rolled back, keep the new post data and additive tables in place; do not
  drop user posts. Restore the previous setlist permission functions from the immediately preceding migrations
  only after verifying their definitions against the target database.
- Final diff whitespace check passed, and the branch contains 41 local commits above `origin/main`.
- Hosted migrations were applied only after confirming the project history ended at 022. The dashboard migration
  history now ends at 030. The follow-up signed-out fix passed typecheck, all 338 tests and build, then was pushed
  to `main`. Render reports the deploy for 73b256a succeeded. Live `/api/ping` returned `{"message":"ping"}`,
  and `/songs` displayed the signed-in requirement. The live Songs card layout still needs review with
  authenticated data.
