# YouTube queue rollout and rollback

## Before enabling

1. Obtain owner approval for the target environment and source permissions.
2. Confirm Render plan, outbound traffic budget, provider quota and Supabase backups.
3. Review [release evidence](./YOUTUBE-QUEUE-RELEASE-EVIDENCE.md) and resolve staging gaps.
4. Back up the database using approved access. Confirm the recovery procedure.
5. Apply the nine queue migrations in filename order in staging first. Verify RLS,
   function grants, setlist triggers and the existing setlist permissions.
6. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for the existing app.
   Set SUPABASE_SERVICE_ROLE_KEY on the server only. Keep ANALYSIS_QUEUE_ENABLED=false
   until the owner approves enabling the feature. Confirm ANALYSIS_PROVIDER is not mock.
7. Verify staging admission, retry, expiry, guest consent and setlist updates. Check
   provider quota behavior and cross device access with approved test accounts.

## Enable and observe

After explicit owner approval, apply reviewed migrations to the approved environment
and enable ANALYSIS_QUEUE_ENABLED=true on the Express service. Check configuration,
queue admission and an authorized test song. Watch queue age, failures, throttling,
database errors and hosting usage. Dedicated metrics and alerts still need setup.
The shared provider IP may exhaust the hourly quota. Resolve the quota plan before
opening traffic to all users.

## Roll back

The flag currently controls both the routes and the processor. Turning it off stops
processing and returns the interface to the existing Analyze flow after restart.
Prefer to drain pending work before disabling it. If immediate shutdown is necessary,
record pending entries and warn affected users. Reenable only after checking leases
and uncertain submissions. A processing setlist link can remain locked while paused.

Keep the additive database migrations and records during application rollback.
Review any pending provider jobs and resume with a compatible version. Do not drop
tables or reset leases blindly. Destructive cleanup requires separate approval.
