# Community verification release checklist

## Before hosted migration

- Obtain explicit production approval before applying hosted changes.
- Run the full Docker PostgreSQL suite with `bash scripts/test-song-postgres.sh`.
- Verify the active app access registry and admin identity in the target project.
- Test simultaneous confirmations, revocation and matching in a disposable database.
- Assign a database operator to run `select private.community_purge_audit();` daily.
  Anonymous audit rows expire after 90 days. Writes also purge expired rows, but idle projects
  need the operator to guarantee cleanup. A scheduled job would require separate approval.
- Confirm backup, restore access, and the expected migration duration before applying changes.

## Rollout

1. Apply the community migrations in order after approval. Existing posts remain unconfirmed.
2. Deploy the application and verify signed-in reads, reviewer grants, key changes and counts.
3. Check mobile and keyboard behavior, reviewer revocation, admin overrides and explicit matching.
4. Monitor RPC errors and database usage. Review the first retention cleanup result.

## Rollback

Revert the application release and revoke authenticated execution of community write RPCs.
Preserve the private tables and audit records under the retention policy. Any data removal or
recording merge needs a separately reviewed migration. Recheck existing Songs and setlists.

## Known limits

The current post and analysis contracts require an estimated key. A result with no key cannot
be published through this flow. Supporting that case needs an explicit upstream no-key contract
and a separate nullable-post design. Do not turn failed analyses into successful results.
EOF

## Production migration evidence

The owner approved applying the community migrations to the SongKeyFinder production
Supabase project. All 31 migrations completed in one guarded transaction and were
recorded in migration history through `202701010031`. A read-only follow-up query
confirmed access enforcement remains enabled, the community recording table exists,
and the confirmation RPC is executable by authenticated users and denied to anonymous users.

No reviewer grants or application deployment were performed in this migration.
## Release verification

The isolated Docker PostgreSQL suite passed 49 SQL checks, the community checks,
concurrent saves and merges, and concurrent community confirmations with duplicate
prevention. Typecheck, security scan, production build and all 366 Vitest tests passed.
Existing test fixtures were updated for the current service-week cutoff and Smart Fill UI.

Arrange daily audit cleanup and complete the application rollout checks after deployment.
