# Song uniqueness production rollout

## Approval and scope

The product owner approved the production Supabase migration and the subsequent push to `main`
that triggers the established Render deployment. The Supabase project reference was checked against
the application's configured project. The SQL Editor was used for the hosted work.

## Preparation

The hosted migration ledger was absent. The hosted application schema was compared with the
repository baseline at `354756e`. The only catalog formatting difference was the existing
`admin_list_saved_songs` definition, which was reviewed as semantically equivalent.

The review covered 95 new migration files in order. List them with

```bash
git diff --diff-filter=A --name-only 354756e...def6d9e -- supabase/migrations
```

The preflight found 6 songs, 6 slots, 6 setlists and 11 audit entries. It found no repeated
song slots, overlong keys, invalid video links, cross-team leaders or unexpected audit fields.

A scoped recovery snapshot of the application tables and catalog was saved outside the repository
with restricted local permissions. It contains private data. Keep it protected and never commit it.
It is a scoped recovery aid and does not replace a full database or Auth backup.

The snapshot was rehearsed in an isolated PostgreSQL container. The first rehearsal caught a
constraint that rejected existing audit fields. Commit `798e95a` preserved those fields and
`def6d9e` added a regression check. The corrected rehearsal passed before production changed.

## Application and verification

The reviewed migration contents ran in one transaction with a schema fingerprint guard, data
preconditions, a 5-second lock timeout and a 120-second statement timeout. The transaction
aborts if the reviewed schema or relevant data changes. Standalone transaction wrappers were
removed from the individual files so the entire batch could commit atomically.

The SQL Editor reported success. A subsequent read-only catalog comparison found no unexpected
schema differences. It reported 6 songs, 6 slots, 6 versions, 1 pending concern and no unmapped
slots. The service role can execute the shared save function. The authenticated role cannot
execute either the shared or legacy save function directly.

The executed bundle had SHA-256
`93ea147668e16d1a55ba9dec38aa62db1d93f710467873e8c3b3518048860176`.
The read-only verification query had SHA-256
`f3f96353453ce36b072c9418db9344c15f569af809604ee11bc45f48d77f270f`.

## Recovery and future migrations

The hosted ledger remains absent after the manual application. A future operator must reconcile
the actual hosted schema and historical migration records before using the CLI. Do not blindly
push migrations or mark them applied. If recovery is needed, preserve current state first and
compare against the protected snapshot with an authorized database operator. Review any proposed
restoration for subsequent writes and permissions before applying it.

## Deployment and acceptance

The approved push updated `main` to `97c08a7`. Render reported that revision live on
[song-key-finder-portfolio](https://dashboard.render.com/web/srv-dbvs4jjrjlhs73fjs8vg/deploys).
The public `/api/ping` returned `{"message":"ping"}` and the saved-song sign-in screen loaded.

The Render settings showed the names `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
`SUPABASE_SERVICE_ROLE_KEY` and `AUTH_ALLOWED_EMAILS`. Their values were not inspected.
A documentation-only follow-up may trigger another deployment. Confirm the latest revision
is live after it completes.

The [release checklist](./SONG-UNIQUENESS-RELEASE-CHECKLIST.md) lists the remaining account,
phone and admin acceptance checks. The Google sign-in flow and authenticated production
writes were not exercised. Use approved disposable data for writes.
