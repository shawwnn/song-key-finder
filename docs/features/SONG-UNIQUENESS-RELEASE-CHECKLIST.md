# Song uniqueness release checklist

## Where things stand

The feature branch passed local checks at `0a11ae3`. It has not been deployed.
The latest fetched `origin/main` at `354756e` has 20 commits absent from the feature branch.
The feature branch has 345 commits absent from main.

A local trial merge used main's versions of the four conflicting files. It failed type checking
and two setlist UI tests. After adding the Supabase service role to the disposable test bootstrap,
all migrations applied, but a correction permission test failed. The trial merge was aborted.
The original feature branch and main were left unchanged.

The newer shared setlist editor also uses a different song-writing path. Before release, integrate
the song picker, duplicate protections and per-slot leaders with that editor, and reconcile the
correction permissions. Preserve the shared setlist access rules and verify both member and admin
access. The local feature-branch results do not verify the combined application.

## Access decision before integration

Main's shared editor admits approved accounts through the server. The new song tools require
setlist-team membership in their database functions. The two rules need a deliberate reconciliation.

The recommended option is to retain shared editing for approved accounts and enforce song checks
through the existing server's verified access path. This needs additional server and database
authorization tests, with no new service. Rollback would need a reviewed database plan.

An alternative is to keep song editing restricted to team members. This is simpler to secure and
maintain, but approved accounts outside the team would lose song editing in the shared editor.
Either option must close the old song-writing path before release.

## Check the new features

Use an approved disposable test environment and existing approved accounts for database-changing checks.
The local preview uses sample data and cannot verify authentication or hosted writes.

- [ ] In Weekly Setlist, search an existing title such as Amazing Grace. Try different capitalization,
  spacing and a misspelling. Review the suggestions before selecting one.
- [ ] Choose a matching song. With the same title, key and YouTube video, confirm the reuse prompt.
  Check that a genuinely different song can still be created deliberately.
- [ ] Leave artist, key, YouTube link and Song Leader empty where allowed. Add or edit details later.
- [ ] Open a song's history. Check the last service, assigned Song Leader, key and video. Select an
  older version and verify the saved choice after refreshing.
- [ ] Assign a Song Leader from the roster, then change or clear the choice. Verify manual choices
  survive later section changes. Check Song Recency for the assigned leader and older legacy entries.
- [ ] On a phone, check title prominence, thumbnail size, missing-image fallback and tap targets.
  Tap the thumbnail and confirm the correct YouTube video opens. App or browser handoff depends on
  the device settings. Check keyboard navigation and focus on desktop.
- [ ] As an admin, open the duplicate bulletin. Confirm the navbar alert stays until the concern is
  resolved. Compare records, review merge impact, and verify the audit and history after resolution.
  Check that an unrelated same-title pair can be marked as not a duplicate.
- [ ] As a non-admin, verify the bulletin, merge and historical correction actions are denied.
  Check team access and confirm a failed save leaves the displayed data unchanged.
- [ ] Verify weekly service selection, rollover, past-week admin corrections and copying the setlist
  still work with the newer shared editor.

## Repeat automated checks

From the integrated release branch, after installing dependencies with `pnpm install --frozen-lockfile`:

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm security:scan
git diff --check
bash scripts/test-song-postgres.sh
bash scripts/test-song-api.sh
```

The database runners require Docker and their pinned images. See the
[Group H record](./SONG-UNIQUENESS-GROUP-H-SUMMARY.md) for image setup and limitations.
Run the shared setlist SQL checks as well in the disposable database. Verify simultaneous saves
and merges, authorization, and both current and past service behavior.

## Prepare a release

1. Fetch `origin` and integrate the latest `origin/main` into a local release branch. Resolve the
   conflicts and review the changes. Keep the original feature branch available.
2. Run the checks above on the combined code. Complete the manual checks with approved test data.
3. Review actual collisions and migration order in an authorized disposable Supabase project.
   Obtain separate approval for hosted migrations and production deployment. Confirm the rollout
   order and recovery plan before changing hosted data.
4. Verify the latest main is included and inspect the final diff.

```bash
git fetch origin
git status --short
git merge-base --is-ancestor origin/main HEAD
git diff --stat origin/main...HEAD
git log --oneline origin/main..HEAD
```

The ancestor check must succeed and the working tree must be clean. If main has advanced, integrate
and retest before proceeding.

5. After the release and hosted migration approvals and successful checks, push the reviewed commit
   with `git push origin HEAD:main`. This triggers the existing Render auto-deploy. Check the Render
   build and smoke-test sign-in, setlist saving, history and admin access. Never force-push.
