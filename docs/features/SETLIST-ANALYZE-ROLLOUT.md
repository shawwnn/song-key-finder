# Setlist analysis rollout and rollback

## Approval and prerequisites

Production migrations, enabling the queue, pushing the release and deploying to Render
require explicit owner approval. This plan does not authorize those actions. Use the existing
Render Express service and Supabase project. Do not create another service or change hosting.

In an approved staging environment, check backups, migration history, access policies,
provider source permissions and quota, Render memory and request limits, and server-only
environment variables. Use authorized videos and approved accounts. Complete the
[review checklist](./SETLIST-ANALYZE-REVIEW-CHECKLIST.md) before requesting release approval.

## Migration order and compatibility

1. Review the migration history and apply pending files in filename order in staging.
   The December 30 migrations add title formatting and spelling overrides, then comparison
   purpose, snapshots, metadata, access checks, application and the started-link lock.
   Earlier queue migrations must already be applied.
2. Verify the SQL checks, function grants and row-level security. Confirm direct client
   access to queue rows is denied and setlist reads and writes require current edit access.
   New title writes are formatted by database triggers. Existing titles are not bulk rewritten.
3. Deploy the matching application with `ANALYSIS_QUEUE_ENABLED=false`. The new server requires
   the new schema before queue routes are enabled. Keep service-role credentials on the server.
   Verify the existing Analyze and Saved Songs flows and spelling overrides.
4. Test coexistence with the previous application version and cached browsers in staging.
   Legacy setlist jobs retain their private purpose. Older clients may lack the spelling
   override or review controls, and their link edits can be rejected while processing.
   Confirm these behaviors before enabling new traffic.
5. With approval, enable the queue on the Express service. Verify the configured provider is
   the intended live provider and observe one authorized test job before widening traffic.

## Monitor

Watch queue age, occupied capacity, failures, provider throttling, storage errors, memory
and hosting usage. Queue diagnostics contain bounded identifiers and memory measurements.
Confirm private URLs, titles and credentials are absent from logs. Configure operational
alerts and an owner before opening traffic to all users. The shared queue has one processing
slot and ten active slots across users.

## Roll back and recover

1. Stop new queue traffic by setting `ANALYSIS_QUEUE_ENABLED=false` on all service instances
   and restarting. This disables queue routes and the processor. It does not disable title
   formatting or remove database guards. Prefer to drain work first when safe.
2. Record pending entries and their lease and provider-job states through approved server
   access. A started setlist link can remain locked while processing is paused. Do not
   reset leases, resubmit uncertain jobs or delete records blindly.
3. Restore a compatible application version only after reviewing its handling of private
   setlist entries. Older servers may show a user's setlist jobs in personal activity.
   Keep additive migrations and stored data in place. Verify existing edits and title
   overrides after rollback.
4. Resume with a compatible server after checking expired leases. Known provider jobs can
   resume polling. Unconfirmed submissions require a user warning before manual retry.
   Check the queue and one authorized test result before reopening traffic.

Database restoration or destructive schema changes need separate approval and a reviewed
backup recovery plan.
