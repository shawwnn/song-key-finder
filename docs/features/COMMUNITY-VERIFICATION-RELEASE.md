# Community verification release checklist

## Before hosted migration

- Obtain explicit production approval. No hosted changes are included in local implementation.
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
