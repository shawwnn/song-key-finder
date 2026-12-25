# Schema audit A.4 — authorization and audit paths

Status: local synthetic role tests complete. Target-environment verification remains pending.

## Results

Replayed 28 migrations in PGlite and used simulated member, nonmember, admin and anonymous identities. The temporary harness was at `/private/tmp/song-schema-audit-pg/auth-audit.cjs`.

Twelve checks completed, including the RLS and privilege checks in the harness. The following paths behaved as expected.

- Anonymous users cannot execute public security-definer functions.
- Members cannot call admin correction, roster assignment or roster management functions.
- An admin correction updates the slot and creates a correction record.
- Members cannot insert a correction record or delete a slot directly.
- Members cannot request another member's recency. Nonmembers cannot read team recency.
- Admin leader assignment rejects a roster member from another team.

Two additional exposures were reproduced.

- The correction RPC stores the caller's supplied previous value. A false value can enter the audit record.
- A planning change can reference a slot from another setlist when the caller supplies its ID. The foreign keys do not require the change and slot to belong to the same setlist.

A.2 also demonstrated direct slot updates without correction logging and direct admin updates to personal saves without an admin-operation record.

## Limits

These results reflect the migration-defined schema and simulated auth. They do not establish the state of the hosted project. No hosted data or policies were changed. Concurrent transaction behavior needs a separate test.
