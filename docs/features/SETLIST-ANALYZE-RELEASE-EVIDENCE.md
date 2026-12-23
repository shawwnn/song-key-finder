# Setlist analysis release evidence

## Verified locally

- `pnpm typecheck` passed.
- `pnpm test` passed 115 files and 338 tests. This includes Analyze and Saved Songs
  regressions, setlist review, queue ownership and capacity, and simulated provider failures.
- `pnpm build` built the client and Express server. The client bundle exceeds the
  configured 500 kB warning threshold. npm also reported unrecognized environment settings.
- `pnpm security:scan` checked 803 repository files and found no high-confidence
  credential patterns. The scan covers known patterns only.
- An isolated PGlite 0.6.4 runtime applied 161 migrations with the local auth bootstrap.
  All 23 top-level SQL test files passed. The bootstrap itself is excluded from the
  test count. SQL title formatting also matched the 14 shared examples.
- The [browser checklist](./SETLIST-ANALYZE-REVIEW-CHECKLIST.md) records local fixture
  checks at mobile and desktop widths.

The SQL runner was a temporary local harness. For a repeat, apply the migrations to a
disposable PostgreSQL or local Supabase database and run each top-level test with
`psql -X -v ON_ERROR_STOP=1` against that database. Use the auth bootstrap only for a
fresh standalone PostgreSQL test database. A local Supabase instance already has auth.

## Release gates

Hosted Supabase policies and deployment compatibility, live provider behavior and quota,
cross-device account restoration, and the full staging browser checklist remain unverified.
PGlite does not establish concurrent database or hosted infrastructure behavior.

Review the [rollout and rollback plan](./SETLIST-ANALYZE-ROLLOUT.md) with the owner. Obtain
explicit approval before production migrations, pushing or deploying, and enabling the queue.
No production migration, provider job, push or deployment was performed.
