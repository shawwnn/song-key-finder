# Weekly setlist rollover and history

## Status

Product rules recorded on 2026-12-19. The hosted release went live on 2026-12-20. This record extends the
[song recency plan](./SONG-RECENCY-AND-REPERTOIRE-PLAN.md) with the rollover and history decisions below.

## Confirmed behavior

- Use Philippine time (`Asia/Manila`) for the Sunday 11:00 p.m. cutoff.
- At the cutoff, the active setlist switches to the following Sunday. Both Praise and Worship start with blank
  songs, keys, YouTube links, and leader assignments.
- Preserve the previous week's saved lineup. Incomplete weeks remain attached to their assigned service date,
  with missing slots and details left blank.
- All approved, signed-in app users can edit the present week and view history. Only admins can edit past weeks,
  change service dates, or delete whole weeks.
- Provide a button from the weekly setlist to a separate history page. Every signed-in app user can view history.
- Advance planning is outside the current workflow. If a future record already exists, preserve it when its week
  becomes active. A separate advance-entry workflow can be considered later.
- Create the new record on the first visit after the cutoff if nobody is using the app at 11 p.m. An open page
  should switch at the cutoff. The application does not need a scheduled job.

## Example

For a service on Sunday, December 20, the December 20 setlist remains active through 10:59:59 p.m. Philippine time.
At 11:00 p.m., the active service date becomes December 27. The December 20 record and any entered items remain
available in history, including blank slots. The December 27 setlist starts empty unless it already exists.

## Local implementation

The implementation uses the existing Express and Supabase architecture.

1. Determine the active service date using trusted database time converted to `Asia/Manila`. Before Sunday
   11:00 p.m., use the upcoming or current Sunday. At and after the cutoff, use the following Sunday.
2. On opening the weekly setlist, atomically find or create the record for the shared team and service date.
   Reuse an existing record without clearing it. Refresh an open page at the cutoff and when it regains focus.
   A newly created week gets an audit entry.
3. Enforce one setlist per team and service date. Check existing duplicates before adding a unique constraint;
   resolve any duplicates explicitly without dropping records. Use a transaction or conflict-safe insert to handle
   simultaneous visits.
4. Keep historical edits on the original record. Only admins can edit past weeks. Future weeks remain read-only.
5. The history button opens `/weekly-setlist/history`. Its weekly table shows dates, leaders, Praise and Worship
   slots, keys, and reference links. The page also shows recorded changes. Empty slots remain visible.
6. Limit history reads and writes to approved, signed-in app users through the existing Express authorization
   boundary. Keep privileged keys on the server. The existing team table remains an internal database relationship.

The previous `readWeeklySetlist` query loaded the latest date. The weekly page now uses the protected current-week
endpoint. The existing `setlists`, `setlist_items`, `songs`, and `setlist_changes` tables hold the records and logs.
The rollover migration adds a unique team/date index and guarded write functions.

When a rollover occurs with unsaved fields open on the current page, the page shows a copyable draft for admin
review. Drafts remain in the open page only and are not saved automatically.

### Timing and retention

Creation on first access avoids a scheduled job and still selects the correct week after downtime. A row may not
exist until someone visits. An exact-time job could create it without visitors but would add monitoring and
deployment work. Both approaches can use the same records.

History supports reviewing previous songs, recency, corrections, and the audit trail. No automatic deletion is
planned. The owner has not chosen a formal retention period. Any future deletion policy requires a separate decision.

## Remaining product decision

1. Should a formal retention period be introduced later? No automatic deletion is planned. The owner asked for
   the reason for retention, and can decide on a time limit if one becomes necessary.

## Acceptance checks

- Test just before and at the cutoff in Philippine time, including clients in other timezones and month/year changes.
- Verify the new week has no inherited songs, keys, links, or leaders. Preserve an already-created next week.
- Verify a partial previous week retains its date, entries, and blank slots.
- Verify concurrent visits produce one record per team/date and retries preserve existing data.
- Verify approved, signed-in users can open the history page and signed-out users cannot read it.
- Verify approved users can edit current lineup fields. Reject non-admin past-week edits, including stale tabs.
  Verify admin corrections retain an audit trail.
- Verify a page left open across the cutoff and a visit after downtime both show the correct week.

## Delivery and rollout

Apply `202612190001_shared_setlist_edit_audit.sql`,
`202612190002_weekly_setlist_rollover.sql`, and
`202612190003_allow_shared_past_setlist_edits.sql`, and
`202612190004_restrict_past_setlist_edits_to_admins.sql` in order. The last migration restores admin-only past edits.
Review existing data before rollout. Duplicate team/date
rows or more than one existing team require manual review. Run the read-only
`supabase/queries/setlist_rollout_preflight.sql` against the target database. An already-deleted active week also requires review. No records are
automatically discarded or restored.

The server needs `SUPABASE_SERVICE_ROLE_KEY` alongside the existing Supabase and allowlist settings. Keep the key
server-only. Test both SQL files under `supabase/tests/` on an isolated database after applying the migrations.
Coordinate the migration and app release because older direct-write clients stop working after the migration.
Future hosted changes require separate approval.

### Hosted rollout evidence — 2026-12-20

- Supabase preflight returned one team, zero duplicate team/date groups, active service date 2026-12-20,
  and zero deleted active weeks.
- The four listed migrations were applied together in one transaction through the Supabase SQL Editor.
  The editor reported success. A read-only verification confirmed the unique week index and soft-delete column,
  zero duplicate weeks, no authenticated-client insert permission on `setlists`, and no authenticated-client
  execute permission on the guarded edit function. The service role can execute the function, and the function
  contains the past-week admin guard.
- [Pull request 6](https://github.com/shawwnn/song-key-finder/pull/6) was merged into `main`. Render reported
  commit `60d6ee2953f56e492e387f75cf2768c40fc71f05` live for
  [song-key-finder-portfolio](https://song-key-finder-portfolio.onrender.com).
- The Render environment contained the server-only variable `SUPABASE_SERVICE_ROLE_KEY`. Its value was not
  recorded. The live weekly setlist and separate history page loaded in the signed-in browser, including the
  weekly history table and edit-history section.
- Local checks passed for TypeScript, 133 Vitest tests, the security scan, the production build, and both SQL
  test files against an isolated PostgreSQL-compatible database. No production test edits were submitted.

The hosted smoke check covered page reads. Live role-specific edits and the actual 11 p.m. cutoff were not
exercised during deployment. The cutoff and permission cases were covered by the isolated tests.

The SQL Editor execution does not register these changes in Supabase migration history. The dashboard showed
no recorded migrations before rollout. Reconcile the full hosted schema and migration ledger before using
`supabase db push` against this project. Do not rerun the migrations blindly.
