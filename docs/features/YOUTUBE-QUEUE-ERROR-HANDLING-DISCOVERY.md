# Queue error handling discovery

Status — Q18–Q24 approved. Queue diagnostics are implemented locally in Group 2.
Further setlist review choices are tracked in the setlist plan.

## Current behavior

- The queue maps some Magic Chords responses to temporary, unsupported or uncertain failures.
  Polling failures often recheck the existing job.
- The queue processor catches storage and worker errors without recording them. The submit
  route can return a provider-unavailable message for an internal storage failure.
- Queue records are durable in Supabase. An interrupted lease can recover a saved provider job
  ID. If submission was not confirmed, the existing recovery path marks it uncertain.
- A process killed for memory exhaustion may not run a catch handler. Hosting logs and memory
  monitoring are needed to identify that cause.

## Proposed improvements

- Classify provider rejection, provider delay, application failure and storage unavailability
  separately. Return safe messages and a reference ID when useful. Show a specific unsupported
  reason only if it can be established from the provider response.
- Add structured server logs for queue transitions and failures, with correlation IDs and safe
  error codes. Exclude tokens, private URLs and raw provider responses. Track memory usage,
  restarts and queue age in hosting monitoring where available.
- Preserve provider job IDs privately and recover expired leases. Avoid resubmission when
  the provider may already have accepted a job. Use bounded retries for safe transient errors.
- Preserve the saved setlist values during failures and surface the appropriate review,
  retry or edit action. See [setlist discovery](./SETLIST-ANALYZE-FORM-DISCOVERY.md).

## Approved decisions

18. If no reliable unsupported reason is available, say so and offer Edit link.
19. Show distinct safe messages for provider trouble and application trouble, with retry
    guidance. Avoid internal exception details.
20. Record structured, redacted diagnostics and monitor restarts and memory. Start with
    existing hosting logs and metrics.
21. Resume a known provider job after a restart. For an unconfirmed submission, warn before
    a manual retry instead of automatically creating another job.

## Approved setlist lookup behavior

22. The setlist fetches title metadata when a link is saved. If lookup fails but key analysis
    succeeds, keep the key and allow manual title entry with a separate lookup message.

## Additional approved decisions

23. If admission fails, keep the draft and offer retry. If an entry was already accepted,
    refresh its status without resubmitting it.
24. If the app loses a submission response, warn that it may already be queued and suggest
    checking activity before retrying.

Verify the approved behavior with simulated provider, storage and process interruption tests
before release. See the [implementation plan](./SETLIST-ANALYZE-IMPLEMENTATION-PLAN.md).
