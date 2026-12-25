# Song uniqueness — Groups A–F integration review

## Result

The local review passed after one cross-feature correction. Group G added isolated PostgreSQL and mobile preview
checks. Group H verified local GoTrue and PostgREST against PostgreSQL.
See the [Group G summary](SONG-UNIQUENESS-GROUP-G-SUMMARY.md) and [Group H summary](SONG-UNIQUENESS-GROUP-H-SUMMARY.md).
No hosted changes or deployments were made.

## What was checked

- Group A protects writes and correction audits. Group B adds stable song/version identities and atomic setlist saves.
- Group C connects search, reuse, optional details and history. Group D adds responsive thumbnails and navigation.
- Group E adds admin-only duplicate review, guarded merges, archived source records and recovery requests.
- Group F stores optional weekly Song Leaders separately from song versions and preserves manual choices.
- A cross-group SQL scenario merges a duplicate, preserves its original leader in the audit, corrects the weekly leader,
  reads the corrected history and checks the archived song is absent from search.

## Correction made

Personal Song Recency previously used the section leader for every slot. It now uses the slot's Song Leader when
attribution is recorded. A manual clear does not count toward the section leader. Older slots retain the previous
section-based recency behavior without writing inferred attribution. The screen explains that distinction.

## Verification

- `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm security:scan` passed. Vitest reported 56 files and 155 tests.
- All 39 SQL checks passed in local PGlite after migration replay with synthetic authentication and rollback fixtures.
  The separate legacy backfill check passed.
- `git diff --check` passed. The build warned about a client chunk above 500 kB and npm environment configuration.

## Remaining checks

- Verify the full Supabase stack and inspect actual collisions in a separately authorized disposable project.
- Verify keyboard navigation, sign-in and YouTube app/browser handoff on real devices.
- Review the result with the owner before approving any production migration or release.
