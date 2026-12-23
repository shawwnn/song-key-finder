# Queue storage and execution decision

Status — Proposed. Owner approval is pending before storage and processor implementation.

## Recommended approach

Store queue entries and results in the existing Supabase database. Use the existing
Express service to advance work with short, recoverable steps while it is running.
On startup or the next request, resume eligible work from durable state.

Use database transactions to admit up to ten entries and claim one active entry.
Store provider job identifiers privately. Enforce ownership and setlist permissions
at the database boundary. Keep guest access scoped to a protected browser session.

This preserves queued work across browser closure and device changes for signed-in
users. A sleeping or stopped Express service cannot advance the queue. Work may wait
until the service wakes. The current Render free plan preference makes this a
material tradeoff to approve.

## Alternative

Use an always running Render service for processing, backed by the same durable
records. A paid web instance could run the processor in Express. A separate worker
would add another service to operate and pay for. Both options need deployment
approval and monitoring. Neither removes the need for atomic claims and recovery.

## Operational details

- Do not use scheduled keepalive requests to keep a free service awake.
- Claim work with an expiring lease and persist provider progress before advancing.
- Handle a lost submission response carefully. A provider may have accepted the job.
- Validate user and setlist access on every operation. Keep any privileged database
  credentials on the server and out of browser bundles.
- Review the provider's authorized access terms and quotas before enabling calls.
- Rollback can disable new submissions and leave existing records available for
  recovery or controlled expiry. Removing stored data requires a separate decision.

## Sources

- [Render free service limits](https://render.com/docs/free)
- [Render background workers](https://render.com/docs/background-workers)
- [Existing cold start decisions](../RENDER-COLD-START-PLAN.md)

## Decision needed

Approve the recommended approach with possible pauses while Render sleeps, or
choose an always running deployment and approve its cost and infrastructure.
Confirm the actual hosting plan and available database permissions before rollout.
