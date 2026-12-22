# Schema audit A.7 — local recheck

Status: local A-group work complete within the approved remediation scope. Hosted verification and rollout remain pending.

## Evidence

- Replayed all 37 migrations in PGlite 0.6.3 with synthetic auth roles and data.
- Rechecked personal owner writes, blocked direct cross-owner admin writes, and audited admin create/update/delete.
- Rechecked actual correction values, planning log references, roster assignment and referenced roster moves.
- Confirmed anonymous execution remains denied for public security-definer functions.
- Added disposable SQL regression checks in [song audit tests](../../supabase/tests/song_audit/).

The migration and test files each meet the 50-line and 120-character limits. Each sub-phase has a local commit. Concurrent transactions and actual Supabase privileges still need target-environment testing.

## Running the SQL checks

Use a disposable database with the migrations applied and a privileged test connection. The fixture starts a transaction. Run all files in the same session and roll back.

```sh
psql -X -v ON_ERROR_STOP=1 \
  -f supabase/tests/song_audit/fixture.sql \
  -f supabase/tests/song_audit/personal_writes.sql \
  -f supabase/tests/song_audit/admin_operations.sql \
  -f supabase/tests/song_audit/correction_values.sql \
  -f supabase/tests/song_audit/team_integrity.sql \
  -c ROLLBACK
```

The SQL files were executed together in PGlite. The psql command was not run against a Supabase instance. Do not run the fixture on a hosted or shared database.

## Remaining release blockers

- Direct setlist updates and shared-song inserts still bypass the intended protected planning path. A local recheck confirmed this. Replace them with an authorized atomic save, migrate the client, and revoke direct writes together in the uniqueness phase.
- Review real-data collisions, ambiguous references, effective hosted grants and migration drift in an authorized test environment.
- Test concurrent writes on PostgreSQL before rollout. The synthetic engine does not establish production concurrency behavior.
- Preserve the separate flexible-service work when integrating this branch.

No hosted changes or deployment were made. The owner reviews this evidence and the residual risks before the uniqueness phase begins.
