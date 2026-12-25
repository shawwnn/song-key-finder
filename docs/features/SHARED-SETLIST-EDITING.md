# Shared setlist editing and audit history

The [rollover and history rules](./WEEKLY-SETLIST-ROLLOVER-AND-HISTORY.md) define the weekly cutoff.
Approved users can edit current lineup fields. Only admins can edit past weeks, change dates, or delete a whole week.

## Approved behavior

- Every approved, signed-in app user can edit Praise and Worship in the current week. Past weeks are admin-only for edits.
- Editable values include songs, section leaders, keys, YouTube links, and song order. Clearing a song also clears its key and link.
- Only admins can delete a whole week. Deletion hides the week from the setlist list and recency while retaining its audit history.
- All approved users can view the read-only edit history. Each change records the verified actor, timestamp, week, section and slot when applicable, field, and previous and new values. The history shows the team roster name when linked, otherwise the account email or ID.
- A field with three recorded changes in the current Philippine calendar week prompts for confirmation before another change. Weeks start Monday in `Asia/Manila`. Initial entries count as changes. No-op saves do not count.
- Stale edits are rejected and the latest values are reloaded. Song swaps check the whole section snapshot.
- Past song and leader changes feed the existing recency calculations. Existing unlogged edits cannot be reconstructed. Older correction records retain the values originally recorded.

Rollover selects the active week at the Sunday 11 p.m. Philippine cutoff. Future weeks remain read-only.

Song selection, version reuse, leader assignment, removal and swaps use the verified Express song tools.
The database checks slot identity and records changes in the same transaction. Approved users can view
previous versions in read-only weeks. The [integration summary](./SONG-UNIQUENESS-SHARED-INTEGRATION-SUMMARY.md)
records the access decision and local verification.

## Security and deployment

The Express API verifies the Supabase session and the existing server-side `AUTH_ALLOWED_EMAILS` allowlist on every request. It uses a server-only Supabase service-role key to call the restricted database functions. The key grants broad project privileges and must never be exposed in a `VITE_` variable, source control, logs, or browser responses. Rotate it if exposed.

The migration revokes direct client writes and old mutation RPC execution so edits and audit records cannot bypass the transaction. It also adds soft deletion and excludes deleted weeks from recency. The database locks the week while checking the current value, counting edits, and writing the change and audit entries.

For an isolated local setup, apply the ordered Supabase migrations and set `SUPABASE_SERVICE_ROLE_KEY` in the server environment alongside the existing Supabase and allowlist settings. Run `supabase/tests/shared_setlist_edit.sql` only against an isolated local database. Its fixtures are rolled back.

The hosted rollout and its read-only verification are recorded in the
[weekly rollover record](./WEEKLY-SETLIST-ROLLOVER-AND-HISTORY.md#hosted-rollout-evidence--2026-12-20).
Role-specific live edits, warning and cancellation, and recency still need manual verification with approved
accounts. Coordinate future migrations with the app release because old direct-write clients stop working after
the migration. Retain audit data during any rollback.

Setlist analysis uses the same shared service week rules as the shared writer.
Approved app users can analyze links in the active service week. Past weeks require admin access.
The server verifies the actor before invoking the analysis functions.
