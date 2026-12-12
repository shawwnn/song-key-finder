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

The current frontend API call sites are `client/analysis/analysis-manager.ts` and `client/auth/AuthProvider.tsx`. Saved-song CRUD uses Supabase directly in `client/lib/saved-songs-repository.ts`, so the Static Site must also receive `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as browser-safe build variables.

Google sign-in builds its return URL from `window.location.origin`. After the move, the new Static Site origin must be added to the Supabase Auth redirect allowlist. The existing Google-to-Supabase callback remains the provider callback documented in the OAuth runbook. Verify the new application origin against the existing Google and Supabase configuration before enabling sign-in on the new URL.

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

## Execution order

1. Add the API-base helper and update the existing client API calls while preserving same-origin relative calls for local development when no public API base is configured.
2. Add the Static Site API-base and Supabase variables to the environment example and document which values are public.
3. Add an Express CORS allowlist that can include the current Web Service origin and the new Static Site origin. Keep the current origin available during the migration.
4. Run the local checks and test the API calls against the local integrated Vite and Express development server.
5. Create the Static Site from the feature branch to obtain its generated URL. Use `dist/spa` as its publish directory and configure the SPA rewrite.
6. Set the Static Site's `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` values.
7. Add the generated Static Site origin and its approved application routes to the Supabase Auth redirect allowlist. Verify the OAuth configuration using the existing runbook.
8. Add the generated Static Site origin to the Express CORS allowlist and redeploy the API service when the production deployment gate is approved.
9. Verify direct navigation to `/`, `/analyze`, `/saved-songs`, and an unknown route. Verify analysis submission, status polling, cancellation, results, errors, signed-out behavior, Google sign-in, and saved-song access.
10. Test the initial page load after the existing Web Service has been idle. Share the new Static Site URL only after the full flow passes.

An optional best-effort `GET /api/ping` warm-up can be added after the Static Site is visible. It may reduce the chance that a user submits an analysis before the backend wakes, but it is not required to remove the initial Render loading screen and does not guarantee an instant analysis request.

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

## Pre-execution audit

Completed on 2026-12-08 before implementation:

- `pnpm typecheck` passed.
- `pnpm test` passed with 21 test files and 87 tests.
- `pnpm build` passed for both the client and server bundles.
- The client output is `dist/spa` as planned.
- The production client bundle is approximately 203 kB gzip. Vite reports a 701 kB minified JavaScript chunk warning. This is a follow-up performance opportunity, not the cause of Render's one-minute Web Service cold start.
- No `render.yaml` or Static Site configuration exists yet.
- The working tree is clean after the two local commits on `codex/render-cold-start`.

## Deployment gate

Creating or changing a production Render service is a deployment and infrastructure change. The repository can be prepared and tested on the feature branch first. Production service creation, user-link switching, and release require product-owner approval under `AGENTS.md`.

## Rollback

Keep the existing `song-key-finder-portfolio` Web Service unchanged until the Static Site flow passes verification. If the split has a problem, continue sharing the existing Web Service URL while the Static Site configuration or API base URL is corrected.

## Current repository state

- Working branch: `codex/render-cold-start` (verification branch); the same tested commit is now fast-forwarded and pushed to `main`.
- The existing homepage headline change is preserved in its own commit, `99938fd chore: update homepage headline`.
- Code preparation is complete in `c50741a feat: support separate static frontend API origin`.
- The tested branch was merged into `main` at `638d2b7 Merge remote-tracking branch 'origin/main' into codex/render-cold-start`; the existing Web Service is deploying that commit.

## Execution record

Completed on 2026-12-08:

- Render Static Site created: `song-key-finder-ui`.
- Static Site URL: `https://song-key-finder-ui.onrender.com`.
- Static Site service ID: `srv-dcbtcq3rjlhs73clek3g`.
- Static Site auto-deploy source is now the `main` branch.
- Initial Static Site build succeeded with `pnpm install --frozen-lockfile && pnpm run build:client` and publish directory `dist/spa`.
- The Static Site has `VITE_API_BASE_URL` set to the existing Web Service URL and has the existing browser-safe Supabase variables configured.
- Render rewrite configured: `/*` → `/index.html` with action `Rewrite`.
- Direct navigation to `/analyze` and `/admin/saved-songs` was verified on the Static Site.
- The existing Web Service has `CORS_ORIGINS` set to the two production origins and the `main` deployment now returns `200 {"message":"ping"}` with `access-control-allow-origin: https://song-key-finder-ui.onrender.com`.
- The cross-origin API check took longer while the free backend woke, confirming that only the backend request can still cold-start; the Static Site itself loaded immediately.

Remaining release check:

- Add `https://song-key-finder-ui.onrender.com` (and the required application routes) to the Supabase Auth redirect allowlist, then verify sign-in and saved-song access before sharing the new link as the primary user URL.

## Follow-up problem/solution record

The Static Site migration has two remaining user-facing concerns, documented in detail in [`STATIC-SITE-WARMUP-AUTH-PLAN.md`](STATIC-SITE-WARMUP-AUTH-PLAN.md):

1. **Problem: backend cold start during login.** The Static Site can load immediately, but post-login `/api/auth/access` may wake the sleeping Web Service. **Solution:** start a non-blocking `/api/ping` warm-up when the Static Site renders, gate Sign in on the ping’s readiness result, and use an approximately 60-second maximum fallback rather than a fixed delay.
2. **Problem: OAuth returns to the old website.** **Solution:** configure Supabase Auth to return to `https://song-key-finder-ui.onrender.com`; keep Google’s provider callback pointed at Supabase, and use the old Render URL only for API requests and temporary rollback.

OAuth client preparation is implemented: the frontend supports `VITE_AUTH_REDIRECT_ORIGIN` and the Static Site has it set to `https://song-key-finder-ui.onrender.com`. The Supabase Auth URL Configuration is updated; production sign-in flow verification remains.

The backend warm-up/readiness solution is also implemented in the client: the app starts a non-blocking `/api/ping`, shares one in-flight request, disables sign-in while the request is pending, and falls back after approximately 60 seconds. The latest client changes still need to be deployed to the Static Site.

Completed dashboard configuration on 2026-12-08:

- Render Static Site `song-key-finder-ui` has `VITE_AUTH_REDIRECT_ORIGIN=https://song-key-finder-ui.onrender.com`; the environment update deployed successfully.
- Supabase Site URL is `https://song-key-finder-ui.onrender.com`.
- Supabase allowed redirects include `https://song-key-finder-ui.onrender.com/**`, while the local and old Web Service URLs remain available for development and rollback.
- Google’s provider callback remains the Supabase callback URL.
- End-to-end Google sign-in from the Static Site was manually verified by the product owner; repeat the smoke check after future deploys.

Manual human verification was subsequently confirmed by the product owner on 2026-12-09 (Asia/Manila). The OAuth/static-site issue is considered cleared; retain the repeatable automated and live smoke checks for future deployments.

Release validation on 2026-12-09 also confirmed HTTP 200 responses for the Static Site root and direct routes. The first backend `/api/ping` request exceeded the 20-second smoke-test window, then a subsequent request returned `{"message":"ping"}` with HTTP 200 after the Web Service woke.

## References

- Repository constraints and deployment gates: `AGENTS.md`.
- Existing architecture: `docs/SYSTEM-ARCHITECTURE.md`.
- Existing deployment record: `docs/DECISION-LOG.md`, D-017.
- Existing Render service URL: `https://song-key-finder-portfolio.onrender.com`.
- Render Static Sites documentation: https://render.com/docs/static-sites.
- Render Free Web Service limitations: https://render.com/docs/free.
