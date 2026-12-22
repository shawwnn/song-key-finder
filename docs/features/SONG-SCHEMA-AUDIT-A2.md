# Schema audit A.2 — local permission verification

Status: complete for a synthetic migration replay. Hosted schema drift and real-data checks remain pending. No production connection was made.

## Test environment

- PGlite 0.6.3, PostgreSQL 19.0, running in memory.
- Replayed all 28 repository migrations in filename order.
- Created synthetic `anon` and `authenticated` roles, an `auth.users` table and an `auth.uid()` function reading a simulated JWT subject.
- Seeded two teams, two members, an admin, an outsider and a sample song and setlist.
- Ran role-switched queries and checked effective privileges and row visibility. The temporary harness was at `/private/tmp/song-schema-audit-pg/audit.cjs`. No package or database was added to the project.

## Results

The replay completed and 15 checks matched their expected observations. Some checks deliberately confirmed exposures, which require follow-up.

| Check | Observed result |
| --- | --- |
| RLS on application tables | Enabled on all 11 public tables. |
| Anonymous catalog read | Denied. |
| Member team reads | Own setlist visible; other team's slot hidden. |
| Nonmember setlist and personal-save reads | No rows returned. |
| Cross-team slot insert or move | Denied. |
| Admin repertoire RPC | Admin succeeds; member and anonymous calls denied. |
| Admin identity correction RPC | Member denied. |
| Direct member slot update | Allowed, including changing `entered_by`; no correction log created. |
| Shared catalog | An authenticated outsider can read and insert songs. |
| Direct admin personal-save update | Allowed without creating an admin-operation record. |

Effective table grants included `authenticated INSERT` on `songs` and `authenticated UPDATE` on `setlist_items`. Anonymous execute permission on the repertoire admin RPC was absent.

## Interpretation

The member and admin boundaries work for the tested RPCs, but direct table writes can bypass the intended correction or admin-operation audit path. Broad catalog access may be intentional for reads; confirm its scope. These findings are reproduced in the synthetic replay and remain subject to verification in the target environment.

## Limitations and next gate

PGlite is not the deployed Supabase runtime. This test used simulated auth claims and locally created roles. It did not inspect hosted grants, platform defaults, deployed functions or real data. The in-memory engine does not verify production concurrency behavior.

A.3 remains open for data integrity and collisions. A.4 should expand role-based tests of write and audit paths. Review fixes and their rollout order at A.5 before changing policies. Do not apply hosted migrations without separate approval.
