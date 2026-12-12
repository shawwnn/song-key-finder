# Static Site Migration: Removing the Initial Loading Delay

**Status:** In progress — implementation is complete in the working branch; live deployment and final verification remain.

## Summary

SongKeyFinder originally served its React frontend and Express backend from one Render Web Service. On the free tier, the service could sleep after inactivity, making visitors wait about a minute before the portfolio appeared.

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

## Outcome

The frontend no longer waits for the backend to wake. Direct SPA routes work, the existing API remains in place, and the old Web Service remains available for rollback. Local readiness tests pass.

Backend cold starts can still affect the first analysis or authentication request after inactivity. The latest client build and the complete Static Site sign-in, saved-song, and cold-start flows still require live production verification.

## Risks / open items

- The backend may take longer than 60 seconds or fail to wake.
- Automatic warm-up may consume additional free-tier hours.
- Authentication must return to the Static Site; the old Web Service remains API-only.

Related: [`docs/RENDER-COLD-START-PLAN.md`](../RENDER-COLD-START-PLAN.md) · [`docs/STATIC-SITE-WARMUP-AUTH-PLAN.md`](../STATIC-SITE-WARMUP-AUTH-PLAN.md)
