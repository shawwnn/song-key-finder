# Google OAuth and Supabase Auth Testing Safeguards

This document defines the safeguards for sharing SongKeyFinder with a small group of approved testers before public release.

## Purpose

A public URL can be probed, abused, or overloaded. Google OAuth Testing mode and Supabase Auth protections reduce that risk, but they do not remove quotas or guarantee zero cost.

## Recommended testing configuration

### 1. Keep Google OAuth in Testing mode

Add only approved friends as Google OAuth test users.

In Google Cloud Console:

```text
Google Auth Platform → Audience → Test users
```

Testing mode limits access to approved test users. Google documents a cap of up to 100 test users, and test authorizations may expire after seven days.

Testing mode is appropriate for the current private test period. Move the OAuth application to production only when public sign-in is intentionally approved.

### 2. Add a SongKeyFinder application allowlist

Google’s test-user list should not be the only protection. SongKeyFinder should also check the authenticated user’s email after Supabase sign-in.

The intended behavior is:

```text
Google sign-in succeeds
→ Supabase returns the authenticated user
→ SongKeyFinder checks the email against approved tester emails
→ Approved email: continue
→ Unapproved email: sign out and show an access-denied message
```

The allowlist must not be hard-coded in the frontend. It should be stored in a protected server-side configuration or an approved Supabase table with appropriate access controls.

Until this application-level check is implemented, share the URL only with the approved Google OAuth test users.

### 3. Keep Supabase Auth rate limits enabled

Do not increase Auth limits during testing. Supabase Auth uses rate limits to reduce brute-force and automated abuse.

The documented default limits include approximately:

- 30 sign-up/sign-in requests per five minutes per IP address.
- 150 token requests per five minutes per IP address.
- HTTP 429 responses when limits are exceeded.

Review the current values in:

```text
Supabase Dashboard → Authentication → Rate Limits
```

The exact limits are controlled by the Supabase project configuration and should be rechecked before public release.

### 4. Enable CAPTCHA protection where applicable

Use Supabase-supported CAPTCHA or Cloudflare Turnstile protection for authentication flows that expose sign-up or verification endpoints. CAPTCHA helps reduce automated abuse but does not replace rate limits or an application allowlist.

### 5. Enforce Row Level Security

Every user-owned table, such as saved songs, must enforce ownership at the database level.

The required rule is:

```text
The authenticated user may read or modify only rows whose user_id matches auth.uid().
```

Do not rely only on frontend filtering. Do not expose a Supabase service-role key in the browser or commit it to source control.

### 6. Monitor Auth activity and usage

During private testing, review:

- Supabase Auth logs.
- Repeated failed sign-ins.
- Unusual IP activity.
- Unexpected growth in authenticated users.
- Database and project usage dashboards.

Configure usage alerts when the selected Supabase plan supports them.

### 7. Share privately during testing

Until the application-level allowlist and production configuration are complete:

- Share the link only with approved friends.
- Keep Google OAuth in Testing mode.
- Do not publish the link broadly.
- Do not increase rate limits to accommodate unexpected traffic.
- Do not expose service keys or dashboard credentials.

## What these safeguards do not guarantee

- Testing mode does not make Google OAuth quota-free.
- Supabase rate limits do not guarantee zero usage or zero billing.
- An OAuth test-user list does not replace database Row Level Security.
- CAPTCHA does not prevent all abuse.
- Stopping a user session does not automatically delete provider or database records.

## Current project status

The current application has:

- Supabase Google OAuth wiring.
- Account selection through Google’s `select_account` prompt.
- Supabase user-specific session handling.
- User-specific saved-song repository behavior designed around the authenticated user ID.

The application-level allowlist enforcement is implemented on the `main` branch. The server
reads `AUTH_ALLOWED_EMAILS` from runtime configuration, validates the
Supabase bearer token with Supabase Auth, and compares the authenticated email against the
normalized allowlist. The browser receives only an allow/deny response. Rejected sessions
are signed out and shown an access-denied message.

The variable must be configured independently in local, preview, and production runtime
environments. It must not use a `VITE_` prefix, appear in `.env.example` with real values,
or be committed to source control.

### Verification gate

- [x] Server-side allowlist endpoint added at `GET /api/auth/access`.
- [x] Missing configuration fails closed with `AUTH_NOT_CONFIGURED`.
- [x] Missing or invalid Supabase tokens return `AUTH_UNAUTHORIZED`.
- [x] Unlisted authenticated emails return `AUTH_FORBIDDEN`.
- [x] Client signs out rejected sessions and does not expose the allowlist.
- [x] `pnpm typecheck` passed.
- [x] `pnpm test` passed: 77 tests across 19 test files.
- [x] `pnpm build` passed.

### Safari/mobile denial regression

The client keeps the rejected-session state visible when Safari emits repeated empty-session
or `SIGNED_OUT` callbacks after the allowlist rejection. The expected UI is:

- The access-denied banner remains visible instead of disappearing after a brief flash.
- The normal **Sign in** button remains available for retrying with another account.
- **Analyze** remains available to an unauthorized visitor.
- **Saved Songs** navigation and save actions remain hidden or unavailable for that visitor.

The automated regression test covers the repeated signed-out-event race. A release check should
still repeat the flow in a fresh mobile Safari tab (or private window) with an email that is not
in `AUTH_ALLOWED_EMAILS`; browser-level verification should be recorded separately from the unit
test result.

This gate covers application-level access control. It does not replace Google OAuth test-user
configuration, Supabase Auth rate limits, RLS verification, secret management, or production
deployment review.

## References

- Google OAuth audience and testing guidance: https://support.google.com/cloud/answer/15549945
- Supabase Auth rate limits: https://supabase.com/docs/guides/auth/rate-limits
- Supabase anonymous sign-in abuse prevention: https://supabase.com/docs/guides/auth/auth-anonymous

# Sign-in verification recovery

The Google redirect and the application access check are separate steps. After Google returns,
the browser sends the Supabase session to `/api/auth/access`. A sleeping Render service, a gateway
page, or a temporary network failure can interrupt this check. The client retries transient
failures up to three times and retains the session for the Retry action. Access still requires an
explicit approval from the API. A denied account is signed out locally.

If the message persists, check the browser network response for `/api/auth/access`, the API's
CORS configuration for the frontend origin, the Render service logs, and Supabase Auth and
`claim_app_access` availability. A 401 indicates an invalid session, a 403 indicates a denied
account, and a 503 indicates verification is unavailable. Never share tokens or private allowlists
in diagnostics. Analysis and setlist operations also depend on verification for signed-in users.

