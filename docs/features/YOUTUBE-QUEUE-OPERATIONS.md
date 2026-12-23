# YouTube queue operations

## Runtime

The Express process claims work from Supabase with an expiring lease. The database
limits admission to ten pending entries and permits one processing entry at a time.
The processor resumes on startup. A sleeping or stopped service cannot advance work.
Render Free can sleep after 15 minutes without inbound traffic and takes about a minute
to wake. Render may also suspend services for unusually high outbound traffic.
See [Render Free limits](https://render.com/docs/free).

## Provider and privacy

[Magic Chords](https://magic-chords.dev/api) documents default limits of 12 submissions
per hour, 30 reads per minute and two concurrent jobs per client IP. All application
users may share the server's outbound IP. A burst can exhaust the hourly quota.
Honor Retry-After. The queue permits one automatic retry after a temporary failure.
The provider can change limits or availability. Confirm live quota policy before rollout.
The public API accepts public URLs. Review [provider terms](https://magic-chords.dev/terms)
for permitted personal, educational and noncommercial use and confirm rights to each
source. API availability alone does not establish permission to process a video.

Provider job IDs grant access to results. Keep them in private database records.
Guest access uses a browser session token. Account transfer requires consent.
Temporary results are visible for 24 hours after completion. Cleanup runs during
processor operation, so physical deletion can lag while the service is stopped.
Explicitly saved songs and setlist keys follow their existing retention rules.

## Incidents and recovery

- For provider throttling, inspect error counts and Retry-After. Avoid manual resubmission
  of uncertain requests because the provider may already have accepted them.
- For a database outage, restore connectivity and check lease recovery after restart.
  An expired lease without a confirmed provider ID becomes a final failure.
- For stale setlist results, check the current link, key and editor permissions.
  The database only applies a result when those checks still pass.
- Monitor queue depth, age, failures, provider throttling and database errors using
  approved operational access. Current code lacks dedicated metrics and alerts.
  Establish an operational review before enabling public traffic.
- Keep credentials and provider job IDs out of logs. Review database backups and
  recovery access. Supabase Free lacks automatic daily backups.
  See [Supabase backups](https://supabase.com/docs/guides/platform/backups).
