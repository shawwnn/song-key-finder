# Static Site Warm-Up and Authentication Plan

**Status:** OAuth client change, production Supabase/Render configuration, and client-side backend warm-up/readiness gating implemented in the working branch. Deployment of the latest client changes and end-to-end verification remain pending.

**Date:** 2026-12-08

## Purpose

Document the proposed behavior for the Render Static Site, the existing Render Web Service cold start, and Google sign-in before implementation begins.

## Problems and solutions at a glance

| Problem | Proposed solution |
| --- | --- |
| **1. The sleeping backend can delay login.** After 15 minutes without traffic, the old free Web Service may sleep. After authentication returns, the Static Site calls `/api/auth/access`, which can become the first request and take about one minute to wake the service. A user can also click Sign in before the backend is ready. | **Warm the backend and gate sign-in by readiness.** When the Static Site renders, send one non-blocking `/api/ping` request to the old API. Disable Sign in only while that request is pending, enable it as soon as the ping succeeds, and use approximately 60 seconds only as a maximum fallback. Never keep the user locked out indefinitely. |
| **2. OAuth may return to the old website.** A login that starts on the Static Site must not finish at `song-key-finder-portfolio.onrender.com`. The old service should be an API destination only. | **Configure Supabase Auth to return to the Static Site.** Keep Google’s provider callback pointed at Supabase, set Supabase’s production Site URL to `https://song-key-finder-ui.onrender.com`, and allow the Static Site return paths. Keep the old URL temporarily for rollback, but do not use it as the default post-login destination. |

## Problem statement

SongKeyFinder now has two Render surfaces:

- Static Site: `https://song-key-finder-ui.onrender.com`
- Existing Express Web Service/API: `https://song-key-finder-portfolio.onrender.com`

The Static Site avoids the initial full-page Render loading screen, but the existing free Web Service can sleep after 15 minutes without inbound traffic. Its next request can take about one minute while the service wakes.

The two primary problems are:

1. **Backend readiness during login:** after authentication returns to the app, the client calls the old Express API to verify access. That request can be the first request after the backend sleeps. A user may also click Sign in before a background wake-up has completed.
2. **Incorrect OAuth return destination:** a login started on the Static Site must return to the Static Site. Returning to the old Web Service URL is a migration/configuration error.

Waking the backend on every Static Site visit is a related free-tier tradeoff: it can keep the Web Service active longer and consume more free instance hours.

## Codebase findings

## OAuth implementation status

The client now supports an optional `VITE_AUTH_REDIRECT_ORIGIN` build-time setting. When it is set, the OAuth return URL uses that trusted HTTP(S) origin while preserving the current internal path. When it is empty, local development and same-origin deployments continue to use the current browser origin.

The Static Site build must set:

```text
VITE_AUTH_REDIRECT_ORIGIN=https://song-key-finder-ui.onrender.com
```

This client change does not change the Google provider callback. The Static Site Render environment variable and the Supabase Auth URL Configuration have now been set; end-to-end production sign-in verification remains.

### The old Web Service is used as an API, not as the intended login UI

The Static Site is configured with `VITE_API_BASE_URL` pointing to the existing Web Service. The API helper uses that value for paths such as `/api/auth/access` and `/api/analyze`.

The API base URL must remain the old Web Service URL for backend requests. It must not be used as the OAuth return URL.

### The client currently asks for a same-origin OAuth return URL

The sign-in path is:

1. `AuthControl` calls `signInWithGoogle()`.
2. `AuthProvider` calls `supabase.auth.signInWithOAuth()` with `redirectTo`.
3. `redirectTo` is built from `window.location.origin` and the current route.

Therefore, when sign-in starts on `https://song-key-finder-ui.onrender.com`, the intended return URL is also on `https://song-key-finder-ui.onrender.com`.

This code does not intentionally redirect the user to `song-key-finder-portfolio.onrender.com`.

### Supabase controls the post-auth application return URL

The OAuth provider callback remains the project-specific Supabase callback. After Supabase completes the provider exchange, Supabase redirects the browser to the application `redirectTo` URL, provided that URL is allowed in Supabase Auth URL Configuration.

The production configuration that must be checked is therefore Supabase Auth URL Configuration:

- **Site URL:** `https://song-key-finder-ui.onrender.com`
- **Additional Redirect URL:** `https://song-key-finder-ui.onrender.com/**`

During migration, retain the old application URL and local development URL as temporary allowed redirects for rollback and testing. The Google Cloud OAuth redirect URI should remain the Supabase callback URI; it should not be changed to the Render Static Site URL.

If the browser really returns to the old Render URL after starting from the Static Site, the likely causes are an incomplete Supabase URL configuration, a stale Static Site build, or a test that actually started from the old Web Service URL. This must be verified end to end before release.

## Recommended solution

### 1. Start a best-effort backend warm-up when the Static Site renders

After the Static Site application mounts, send one background request to:

```text
GET https://song-key-finder-portfolio.onrender.com/api/ping
```

The Static Site must render immediately and must not wait for this request. The request exists only to give the sleeping Web Service a chance to wake before the user submits an analysis or completes sign-in.

The warm-up should:

- Use the configured API base URL.
- Be excluded from service-worker caching.
- Fail silently if the backend is unavailable or CORS is not available.
- Avoid duplicate in-flight warm-up requests within the same page.
- Be safe to call from local development, where the API base is relative.

### 2. Use readiness-based sign-in gating

The Sign in button should be disabled while the initial warm-up is pending and display a truthful state such as `Preparing sign-in…`.

The button should become enabled immediately when `/api/ping` succeeds. Do not wait a fixed 30 or 60 seconds when the backend has already responded.

Use a maximum gate of approximately 60 seconds only as a safety cap:

- Before success: keep the button disabled and show the preparation state.
- On success: enable Sign in immediately.
- After the safety cap: enable Sign in with a warning that the service may still be waking.
- Never leave the user permanently unable to sign in because the warm-up request failed.

The sign-in action should also reuse or start the same warm-up promise. This covers the case where the user leaves the Static Site open for more than 15 minutes and the backend sleeps again.

This is safer than a hardcoded 30-second delay. Thirty seconds may expire before Render is ready; a hardcoded one-minute lockout may block users unnecessarily. The ping response is the readiness signal, and the timeout is only a fallback.

### 3. Keep the OAuth return destination on the Static Site

The Static Site should use this flow:

```text
Static Site
  -> Supabase Auth authorize endpoint
  -> Google
  -> Supabase Auth callback
  -> Static Site current route
```

The old Web Service should appear only in API requests, such as:

```text
Static Site -> old Web Service /api/ping
Static Site -> old Web Service /api/auth/access
Static Site -> old Web Service /api/analyze
```

A document navigation to the old Web Service after sign-in is not expected behavior.

## Edge cases to handle

### User clicks Sign in immediately

The warm-up and OAuth flow may race. Reuse the in-flight warm-up request and, after the OAuth return, continue the access check when the backend responds. If the safety cap expires, allow the user to continue rather than trapping them behind a disabled button.

### User waits longer than 15 minutes

The backend may sleep again while the Static Site tab remains open. The Sign in action must start another best-effort warm-up rather than relying only on the initial page-load ping.

### Multiple tabs or refreshes

Multiple Static Site tabs may send multiple pings. This is harmless functionally, but the client should avoid duplicate requests within one page where practical.

### CORS or network failure

The Static Site must still render. The warm-up failure should not break routing, anonymous use, or the ability to retry sign-in.

### Stale deployment or wrong Supabase configuration

A production test must inspect the browser’s final URL and network requests. The final document URL after sign-in must remain on `song-key-finder-ui.onrender.com`; the old Web Service should only receive API requests.

### Free-tier usage

An automatic ping on every Static Site visit can wake the backend even when a visitor never signs in or analyzes a song. Render instance-hour usage should be monitored. This approach is acceptable as a best-effort short-term optimization only if the resulting usage remains within the product’s free-tier preference.

## Verification plan before release

1. Let the Web Service sleep for at least 15 minutes.
2. Open the Static Site and confirm the page renders without the Render Web Service loading screen.
3. Confirm a background `/api/ping` request is sent to the old Web Service.
4. Confirm the Sign in button enables when the readiness request succeeds.
5. Start Google sign-in from the Static Site.
6. Confirm Google returns to the Supabase callback, then Supabase returns to the Static Site current route.
7. Confirm `/api/auth/access` is an API request to the old Web Service, not a browser navigation to its UI.
8. Test sign-in immediately, after the backend is warm, and after the Static Site has remained open for more than 15 minutes.
9. Confirm the old Web Service URL remains available as a rollback URL but is not the default post-login destination.

## Decision summary

The recommended short-term design is:

- Static Site renders immediately.
- Static Site starts a non-blocking backend warm-up.
- Sign in is readiness-gated, with a maximum 60-second fallback rather than a fixed delay.
- Supabase Auth redirects back to the Static Site.
- The old Render Web Service remains the API only.

The OAuth and warm-up client changes are now implemented and tested locally. The latest client build must be deployed to the Static Site, then the cold-start and Google sign-in flows must be verified before declaring the migration complete.

## Implementation record

### OAuth return fix

Implemented in:

- `client/auth/auth-redirect.ts`
- `client/auth/AuthProvider.tsx`
- `.env.example`

The client now supports the public build-time variable:

```text
VITE_AUTH_REDIRECT_ORIGIN=https://song-key-finder-ui.onrender.com
```

The helper preserves the current internal route, query string, and hash while using the configured HTTP(S) origin. It rejects external return paths and falls back to the current browser origin when the variable is empty or invalid.

The OAuth flow remains:

```text
Static Site -> Supabase Auth -> Google -> Supabase callback -> Static Site
```

The old Render Web Service remains an API destination only. It is not the intended OAuth return destination.

### Backend warm-up and readiness gating

Implemented in:

- `client/lib/api-readiness.ts`
- `client/App.tsx`
- `client/components/auth/AuthControl.tsx`
- `client/components/analysis/SaveAnalysisResult.tsx`

Behavior:

1. The app starts one best-effort `GET /api/ping` request after the Static Site mounts.
2. The Static Site renders immediately; it does not wait for the ping.
3. A shared singleton prevents duplicate in-flight pings in the same page.
4. Readiness states are `idle`, `warming`, `ready`, and `timedOut`.
5. The header Sign in control and the Save key sign-in path show `Preparing sign-in…` and remain disabled while the ping is pending.
6. Sign in becomes available immediately after a successful ping.
7. After approximately 60 seconds, the client aborts the warm-up request, enables the control as a fallback, and allows the user to continue rather than blocking indefinitely.
8. A later sign-in attempt can start another warm-up, covering a tab that remained open long enough for the free Web Service to sleep again.

The service worker does not cache `/api/*`, so the warm-up remains a real request to the backend.

### Production dashboard configuration completed

The following production settings were applied:

- Render Static Site environment variable: `VITE_AUTH_REDIRECT_ORIGIN=https://song-key-finder-ui.onrender.com`.
- Supabase Site URL: `https://song-key-finder-ui.onrender.com`.
- Supabase allowed redirect: `https://song-key-finder-ui.onrender.com/**`.
- Existing local and old Web Service redirect entries were retained for development and rollback.
- Google’s provider callback remains the Supabase callback URL.

The Render environment update deployed successfully. The latest warm-up client source still needs to be deployed from the working branch to `main` before the live Static Site includes the new ping and button-gating behavior.

## Does this solve the problem?

### OAuth redirect problem

The configuration and client changes address the identified redirect problem: a login initiated on the Static Site is configured to return to the Static Site, while the old Render service is used for API requests. This is expected to solve the old-website return issue once the latest client build is deployed and the complete Google sign-in flow is verified.

It does not guarantee that every OAuth error disappears. Google account approval, Supabase session errors, provider failures, and an incorrect or stale deployment can still cause authentication failure. The final browser URL and network requests must be checked.

### Backend cold-start problem

The warm-up/readiness change reduces the chance that the user experiences the backend’s cold start during login. It does not remove Render’s free-tier cold start or guarantee a response in under one minute.

The remaining limitations are:

- A user who clicks immediately may still encounter the fallback path.
- The backend may fail to wake or may take longer than the safety cap.
- Opening the Static Site can wake the backend even if the visitor never signs in, consuming more free instance hours.
- A Static Site tab left open for more than 15 minutes may need another warm-up.

The correct product claim is therefore “best-effort backend warm-up with a truthful readiness state,” not “instant login” or “no cold starts.”

## How to test

## Manual verification record

On 2026-12-09 (Asia/Manila), the product owner confirmed that the OAuth/static-site issue passed manual human testing. This closes the manual verification gate for the redirect and readiness behavior described in this plan.

The automated checks and live endpoint smoke checks below remain the repeatable release evidence for future changes.

## Release validation record

On 2026-12-09 (Asia/Manila):

- `pnpm test` passed: 26 test files, 108 tests.
- `pnpm typecheck` passed.
- `pnpm build` passed for the client and server bundles.
- `git diff --check` passed.
- Static Site `/`, `/analyze`, `/saved-songs`, and an unknown route each returned HTTP 200.
- The first backend `/api/ping` smoke request did not complete within the 20-second check window, consistent with a sleeping free Web Service.
- A subsequent backend `/api/ping` request returned `{"message":"ping"}` with HTTP 200 after the service woke.
- Product-owner manual human verification cleared the OAuth/static-site issue.

This evidence confirms the intended split behavior: the Static Site routes remain available while the backend can cold-start independently.

### Automated repository checks

Run the commands defined in `package.json`:

```bash
pnpm test
pnpm typecheck
pnpm build
git diff --check
```

The implementation currently passes 26 test files with 108 tests, TypeScript validation, the client/server production build, and whitespace validation.

### Local behavior check

1. Run `pnpm dev`.
2. Open the local application at the configured Vite port.
3. Confirm the app renders without waiting for the ping to finish.
4. In browser DevTools, open Network and confirm a `GET /api/ping` request is made.
5. If Supabase is configured locally, confirm the button initially shows `Preparing sign-in…` while the ping is pending, then becomes available after the response.
6. Start sign-in and confirm the local return URL remains on the local origin.

Local development uses the current browser origin because `VITE_AUTH_REDIRECT_ORIGIN` is intentionally empty in the example configuration.

### Live cold-start check

This test must be run against the deployed Static Site after the latest client changes are on `main`:

1. Confirm the Static Site deployment commit contains `client/lib/api-readiness.ts` and `client/App.tsx` calls `warmApi()`.
2. Allow the old Web Service to receive no traffic for at least 15 minutes.
3. Open `https://song-key-finder-ui.onrender.com` in a fresh browser tab.
4. Confirm the React interface appears without the old Web Service loading page.
5. In DevTools Network, confirm the Static Site sends `GET https://song-key-finder-portfolio.onrender.com/api/ping`.
6. Confirm the Sign in control shows `Preparing sign-in…` while the ping is pending.
7. Confirm it becomes enabled after the ping succeeds, or after the approximately 60-second fallback.
8. Confirm the page remains usable if the ping fails.

### Live OAuth check

Use DevTools Network with **Preserve log** enabled:

1. Start from `https://song-key-finder-ui.onrender.com/analyze` or another Static Site route.
2. Click Sign in with Google.
3. Confirm the provider callback goes to the project’s Supabase callback URL.
4. Complete Google authentication with an approved account.
5. Confirm the final document URL is on `song-key-finder-ui.onrender.com`, preserving the intended route.
6. Confirm `/api/auth/access` is an XHR/fetch request to `song-key-finder-portfolio.onrender.com`, not a browser document navigation.
7. Confirm the app reaches the signed-in state or shows the appropriate access-denied state.
8. Repeat from `/saved-songs` and from the Save key flow.

### Rollback and failure checks

- Starting from the old Web Service URL should remain usable during migration because its redirect URL is still allowlisted.
- A failed warm-up must not prevent the Static Site from rendering.
- A sign-in attempt after the Static Site tab has been open for more than 15 minutes should start another best-effort warm-up.
- If the final URL returns to the old website, inspect the deployed client build, `VITE_AUTH_REDIRECT_ORIGIN`, Supabase Site URL, and Supabase redirect allowlist before changing Google’s provider callback.
