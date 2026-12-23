# YouTube queue release evidence

## Local verification

Group 1 records queue admission, leases and processor behavior in the
[architecture summary](./YOUTUBE-QUEUE-GROUP-1-SUMMARY.md).
Group 2 records the interface and setlist integration in the
[interface summary](./YOUTUBE-QUEUE-GROUP-2-SUMMARY.md).

The Group 3 review ran the following commands successfully.

- `pnpm typecheck`
- `pnpm test` — 151 tests across 46 files
- `pnpm build` — client and server built, with a client chunk size warning
- `pnpm security:scan` — 333 files checked for known credential patterns

The credential scan is a pattern check. The Group 2 summary records local PostgreSQL
migration and assertion results using compatible fixtures.

## Release evidence still needed

- Confirm the hosting plan, outbound traffic limits and database permissions.
- Review provider terms, source rights and available quota before enabling traffic.
- Validate migrations and access policies in an approved staging Supabase project.
- Verify mobile and desktop navigation, keyboard access, guest transfer and account
  restoration across devices in staging.
- Exercise provider throttling, restart recovery and setlist edits in staging.
- Confirm backup and recovery access and arrange monitoring for queue age and failures.

No production migration, provider job or deployment was performed for this review.
