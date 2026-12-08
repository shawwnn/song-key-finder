# Render Cold-Start Plan

## Purpose

This document records the execution context and agreed direction for removing the one-minute Render loading screen that appears before SongKeyFinder's initial page loads.

Date recorded: 2026-12-08

## User need

- SongKeyFinder has four users.
- Usage is brief, about five minutes per user per day.
- Users arrive at random times.
- The initial Render loading screen is the problem. The delay occurs before the React interface appears.
- The user prefers to keep the service free and does not want to upgrade to a paid Render compute plan.
- Silence Cutter is a separate project. Its Render free-hour usage is shared with SongKeyFinder only if both services are in the same Render workspace. Verify this in the Render dashboard before relying on workspace quota calculations.

## Current architecture

SongKeyFinder is a React and Express application in one repository.

```text
Browser → Render Web Service → Express
                              ├─ serves the built React SPA
                              └─ serves /api/* analysis and auth routes
```

- React, TypeScript, and Vite provide the user interface in `client/`.
- Node.js and Express provide the backend in `server/`.
- The client production bundle is written to `dist/spa`.
- The existing Render Web Service is `song-key-finder-portfolio` at `https://song-key-finder-portfolio.onrender.com`.
- `server/node-build.ts` serves `dist/spa` and starts the Express service.
- The client currently calls relative API paths such as `/api/analyze` and `/api/auth/access`.

## Cause of the delay

Render Free Web Services sleep after a period without traffic. The entire current service sleeps because Express is responsible for delivering both the React interface and the API. The next visitor waits for Render to start the service before the React files can be delivered.

Express is not inherently too slow, and the React app is not inherently too large. The main delay is the Render Free Web Service cold start.

## Agreed direction

Host the React frontend as a separate Render Static Site and keep the existing Express Web Service as the backend.

```text
Browser → Render Static Site CDN → React SPA appears immediately
Browser → Express Web Service → /api/* requests for analysis and auth
```

The Static Site is the complete SongKeyFinder React SPA. It is not only a landing page. Users can navigate through the app, submit a song, see processing state, view results, and see errors at the new Static Site URL.

The browser continues to communicate with Express over HTTPS. The split does not remove backend communication or real-time progress polling. It changes where the initial React files are served from.

## User experience after the change

1. A user opens the new Static Site URL.
2. The React interface appears without Render's Web Service loading screen.
3. React sends analysis requests to the existing Express API.
4. If the API has been asleep, the first analysis request may still wait while Express wakes.
5. The user sees the existing processing, result, and error states inside the React app.

The initial page-load delay is addressed. A cold start during the first analysis remains possible on the free backend.

## Free-tier decision

Do not use a keep-alive ping as the primary solution. Because users arrive randomly, scheduled pings would keep the backend awake for most of the month and could consume nearly all shared Render Free Web Service hours. A paid always-on backend is also outside the current preference.

The Static Site keeps the frontend available without consuming Web Service instance hours. The Express backend continues using Free Web Service hours only while active.

## Code and deployment implications

This is mostly a Render deployment change, but it is not completely configuration-only with the current code.

The current relative calls to `/api/*` would target the Static Site domain after the split. A small frontend configuration change is required so those calls target the existing Express URL, for example through a `VITE_API_BASE_URL` build-time variable and a shared API request helper.

Express must allow the Static Site origin through CORS. The current server uses wildcard CORS. Production CORS should be restricted to approved origins before the split is released.

No second React codebase, backend framework, analysis engine, database, queue, or authentication system is part of this plan. Both Render services can use the same Git repository and frontend source.

## Planned Render setup

Create a new Render Static Site from the same repository and branch after the code change is ready.

- Static Site build command: use the repository's client build command, `pnpm build:client`, with dependency installation configured according to the Render project settings.
- Publish directory: `dist/spa`.
- SPA rewrite: route client-side paths to `/index.html` so React Router routes continue to work on direct visits.
- Frontend environment: set the public API base URL to `https://song-key-finder-portfolio.onrender.com`.
- Existing Express service: keep its current API URL and server-side secrets.
- User link: share the new Static Site URL after the full flow is verified.

Render Static Site rewrites can support SPA client-side routing. Any attempt to proxy `/api/*` through a Render rewrite must be verified before relying on it. The explicit API base URL approach is the planned implementation because the current client uses relative API paths.

## Acceptance criteria

- Opening the Static Site URL displays the complete React SPA without waiting for the Express Web Service to wake.
- React Router routes work on direct navigation and refresh.
- A user can submit a YouTube link through the Static Site.
- The browser reaches the existing Express API successfully from the Static Site origin.
- Processing status polling, cancellation, results, errors, and auth access behavior continue to work.
- A sleeping backend produces an in-app waiting state during analysis, not the Render full-page loading screen.
- Production CORS allows the Static Site origin and does not remain broadly open without an approved reason.
- Existing users can still use the current Web Service URL during testing and rollback.
- `pnpm typecheck`, `pnpm test`, `pnpm build`, and `git diff --check` are run before release. Results must be recorded accurately.

## Deployment gate

Creating or changing a production Render service is a deployment and infrastructure change. The repository can be prepared and tested on the feature branch first. Production service creation, user-link switching, and release require product-owner approval under `AGENTS.md`.

## Rollback

Keep the existing `song-key-finder-portfolio` Web Service unchanged until the Static Site flow passes verification. If the split has a problem, continue sharing the existing Web Service URL while the Static Site configuration or API base URL is corrected.

## Current repository state

- Working branch: `codex/render-cold-start`.
- `client/pages/Index.tsx` had an existing user change before this work began. It has been preserved.
- No code or Render deployment configuration has been changed for this plan yet.

## References

- Repository constraints and deployment gates: `AGENTS.md`.
- Existing architecture: `docs/SYSTEM-ARCHITECTURE.md`.
- Existing deployment record: `docs/DECISION-LOG.md`, D-017.
- Existing Render service URL: `https://song-key-finder-portfolio.onrender.com`.
- Render Static Sites documentation: https://render.com/docs/static-sites.
- Render Free Web Service limitations: https://render.com/docs/free.
