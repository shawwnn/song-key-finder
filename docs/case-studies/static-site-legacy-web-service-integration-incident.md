# Static Site Migration: Removing the Initial Loading Delay

**Status:** Complete — implementation and the live verification record were completed on 2026-12-09.

## Summary

SongKeyFinder originally served its React frontend and Express backend from one Render Web Service. On the free tier, the service could sleep after inactivity, making visitors wait about a minute before the portfolio appeared.

## Hosting and rendering terminology

The migrated frontend is hosted by Render's **Static Site** service at `song-key-finder-ui.onrender.com`, while the Express API remains on the separate `song-key-finder-portfolio` Web Service. "Static Site" here describes Render's hosting model; it does not mean the app uses static-site generation (SSG).

The frontend is a Vite-built, client-rendered React SPA. Vite produces static assets, including the SPA shell, and the browser renders the routes through React Router. The build does not pre-render a separate HTML page for each route. The Express Web Service continues to provide the `/api/*` analysis and authentication endpoints.

## Problem

The sleeping backend was also responsible for delivering the frontend. This made a healthy application look slow or unavailable during its first visit after inactivity.

## Solution

- Serve the React application from the Render Static Site `song-key-finder-ui`.
- Keep `song-key-finder-portfolio` as the API for analysis and authentication.
- Route frontend API calls to the Web Service and restrict CORS to the approved Static Site origin.
- On startup, send a non-blocking `GET /api/ping` to warm the backend:
  - the page renders immediately;
  - Sign in shows `Preparing sign-in…` while the backend is warming;
  - Sign in enables when the ping succeeds;
  - after approximately 60 seconds, it enables as a fallback.

The 60-second limit is a safety cap, not a guarantee. It prevents users from being blocked indefinitely while preserving the existing React/Express architecture.

## Sign-in readiness: what triggers the waiting state?

The Static Site always renders the sign-in control when authentication is configured. It does not show a visible numeric countdown on every page load. The button displays `Preparing sign-in…` only while the client is waiting for the backend readiness request, and it becomes available as soon as that request succeeds. The approximately 60-second timer is an internal maximum fallback, not a user-facing countdown.

The waiting state is triggered by an Express request, not by browser session storage:

1. After the app mounts, `client/App.tsx` calls `warmApi()`.
2. `warmApi()` sends `GET /api/ping` to the configured API base URL, which is the existing Express Web Service on the Static Site deployment.
3. `client/lib/api-readiness.ts` keeps the readiness state and the in-flight promise in module memory, preventing duplicate pings within the page.
4. `AuthControl` disables Sign in only while readiness is `warming`. A successful ping changes the state to `ready`; a failed or timed-out ping changes it to `timedOut`, which allows the user to try signing in rather than blocking indefinitely.
5. A later sign-in attempt can start another warm-up if the tab has remained open long enough for the backend to sleep again.

`sessionStorage` is not used to start, persist, or count down sign-in readiness. It is reserved for the separate saved-song handoff and active-analysis recovery flows. Readiness is intentionally best-effort and page-scoped; the backend ping remains the readiness signal.

## Outcome

The frontend no longer waits for the backend to wake. Direct SPA routes work, the existing API remains in place, and the old Web Service remains available for rollback. Local readiness tests pass.

Backend cold starts can still affect the first analysis or authentication request after inactivity. The release record documents successful local checks, live endpoint checks, and product-owner manual verification; future deployments should repeat the cold-start and sign-in smoke checks.

## Risks / open items

- The backend may take longer than 60 seconds or fail to wake; the fallback enables sign-in but does not guarantee that the next API request will succeed immediately.
- Automatic warm-up may consume additional free-tier hours.
- Authentication must return to the Static Site; the old Web Service remains API-only.

Related: [`docs/RENDER-COLD-START-PLAN.md`](../RENDER-COLD-START-PLAN.md) · [`docs/STATIC-SITE-WARMUP-AUTH-PLAN.md`](../STATIC-SITE-WARMUP-AUTH-PLAN.md)
