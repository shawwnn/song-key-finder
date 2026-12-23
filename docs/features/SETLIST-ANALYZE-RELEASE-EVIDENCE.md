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
The local verification did not run production provider jobs.

## Production migration

The owner approved the production migrations before pushing main. The Supabase dashboard
had no migration ledger or backups. The production project matched the deployed app.
The preflight compared the relevant 84 columns, 18 functions and 9 triggers with the
tested baseline. One admin listing function differed in its body and retained the expected
return shape and admin check.

The 22 December 30 migrations were applied together in a transaction. The dashboard
reported success. A follow-up query confirmed versions 202612300001 through
202612300022, the new title column and comparison function. Row-level security is enabled
on the new migration ledger. No historical versions were marked applied.

The earlier 139 migrations were not recorded in the original production ledger. Reconcile
that history against the live schema before using a full CLI database push. The migration
ledger was populated with versions and names for the newly applied files. Full staging
and authenticated browser checks remain pending.
