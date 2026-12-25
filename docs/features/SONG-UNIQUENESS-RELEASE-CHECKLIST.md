# Song uniqueness release checklist

## Current state

The local branch `codex/song-identity-release` includes the song feature and the shared setlist editor
from `origin/main` at `354756e`. The original feature branch remains available. The integration story
and individual commits are in the [integration summary](./SONG-UNIQUENESS-SHARED-INTEGRATION-SUMMARY.md).

The owner selected shared editing for approved accounts. Express verifies each account and supplies
the actor to the restricted song write functions. Database checks protect service weeks, slot identity,
duplicate prevention, audit history and confirmation after repeated edits.

The production migration was approved, applied and verified through the Supabase SQL Editor.
See the [production rollout record](./SONG-UNIQUENESS-PRODUCTION-ROLLOUT.md) for the evidence
and remaining deployment checks.

## Local checks completed

- [x] Fetch and include the latest observed `origin/main`.
- [x] Run `pnpm typecheck`.
- [x] Run `pnpm test` with 208 tests across 71 files.
- [x] Run `pnpm build` and `pnpm security:scan`.
- [x] Apply all 130 migrations to disposable PostgreSQL.
- [x] Run 49 song SQL checks and both concurrent save and merge checks.
- [x] Run the shared editing, weekly rollover and archived-date SQL checks.
- [x] Run `bash scripts/test-song-api.sh` against local GoTrue and PostgREST.
- [x] Verify local REST access boundaries, stale conflicts, leader changes, removal, merge and audit.
- [x] Review whitespace with `git diff --check`.

The database runners need Docker and the pinned images listed in the
[Group H record](./SONG-UNIQUENESS-GROUP-H-SUMMARY.md). Their fixture data is synthetic.
Local checks do not verify hosted data or the production OAuth configuration.

## Manual acceptance on an approved test environment

Use existing approved accounts and disposable data. Record the account role, device and result.

- [ ] Search for Amazing Grace with different spacing, capitalization and a misspelling. Review suggestions.
- [ ] Enter the same title, key and YouTube video. Confirm the reuse prompt and test deliberate creation.
- [ ] Leave artist, key, video and Song Leader empty where allowed. Edit the details later.
- [ ] Open previous versions. Check the service date, assigned leader, key and video, then reuse a version.
- [ ] Assign, change and clear a Song Leader. Check Song Recency and legacy entries.
- [ ] On a phone, check title size, thumbnail size, fallback and YouTube app or browser handoff.
- [ ] As an admin, review a duplicate bulletin, its navbar alert, merge impact, audit and dismissal.
- [ ] As a non-admin, verify admin actions are denied and past weeks are read-only.
- [ ] Check weekly rollover, service selection, swaps, removal, copy and failed-save retry.

## Hosted release preparation

The steps below describe the release controls. The rollout record documents the completed
production database work and the absent migration ledger.

1. Obtain approval to review and migrate the intended hosted environment. Confirm the project reference.
2. Compare hosted migration history with the repository and inspect the dry run. There are 95 new
   migration files relative to the fetched main. The actual pending count depends on hosted history.
3. Review existing duplicate and invalid records, migration preconditions and permissions in an
   authorized disposable environment. Take a backup and agree on recovery before production changes.
4. Verify the current Render application remains compatible during the migration window. Confirm
   `SUPABASE_SERVICE_ROLE_KEY` stays server-only and the approved email allowlist is configured.
5. Obtain explicit approval for production migrations and the Render deployment. Apply only the
   reviewed migrations to the intended project, then verify the result before pushing the application.

Supabase CLI versions differ in their default target. Check the installed version and help first.
For CLI v3, the documented remote checks are

```bash
supabase --version
supabase migration list --remote
supabase db push --dry-run --remote
```

For older CLI versions, check their help for the linked-project flags. See the
[Supabase CLI migration guide](https://supabase.com/docs/guides/local-development/cli/migrating-to-v3)
and [local development workflow](https://supabase.com/docs/guides/local-development/cli-workflows).
The production migration command requires separate approval. The hosted ledger was absent during
this rollout, so do not run a blind database push or mark migrations applied without reconciliation.

## Review and push

Run these commands in the local release worktree

```bash
cd /private/tmp/song-key-finder-song-release
git fetch origin
git status --short
git merge-base --is-ancestor origin/main HEAD
git diff --check origin/main...HEAD
git diff --stat origin/main...HEAD
git log --oneline origin/main..HEAD
```

The working tree must be clean and the ancestor command must succeed. If main advanced, integrate
and retest before releasing. Review the diff and the hosted migration evidence.

After explicit production approval and successful migration verification, this command updates main
and triggers the established Render deployment

```bash
git push origin HEAD:main
```

Never force-push. Check the Render build and smoke-test sign-in, setlist saving, history and admin
access. Record the deployed commit and results. The service is
[SongKeyFinder on Render](https://song-key-finder-portfolio.onrender.com).

## Observed deployment

Render reported `97c08a7` live. The public API ping and saved-song sign-in screen loaded.
See the [rollout record](./SONG-UNIQUENESS-PRODUCTION-ROLLOUT.md) for configuration checks
and the remaining authenticated and phone acceptance work.
