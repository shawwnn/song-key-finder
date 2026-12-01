# Phase Acceptance Criteria

A phase is complete only when its deliverables are demonstrated, relevant checks are run, limitations are recorded, and the product owner approves progression.

## Phase 0 — Governance

**Status:** COMPLETE — approved by the product owner.

- [x] MVP scope and exclusions approved.
- [x] User journey approved.
- [x] Technology baseline confirmed or revised in decision log (D-005).
- [x] AI tool responsibilities and workflow approved.
- [x] Decision gates understood.
- [x] Repository instructions and docs committed.

## Phase 1 — Foundation

**Status:** COMPLETE — approved by the product owner. Open items carried forward: Codex access and skills placement.

- [x] GitHub repository exists and is canonical.
- [x] Target folder structure exists (`client/`, `server/`, `shared/`).
- [x] React/Vite frontend runs locally.
- [x] Node.js + Express server and API skeleton run locally.
- [ ] Builder and Codex access the same repository. Builder is verified; Codex is not yet configured.
- [ ] Skills are placed in the correct repository location and explicitly invoked where needed. `.agents/skills/` is the intended location and does not exist yet.
- [ ] No secrets or real credentials are committed. Deferred by the product owner: the tracked `.env` holds a Builder key and a ping message and has not been reviewed.

## Phase 2 — Design system

- [ ] Color, typography, spacing, and component rules documented.
- [ ] Core reusable components implemented.
- [ ] Keyboard focus and contrast reviewed.
- [ ] Responsive behavior reviewed.

## Phase 3 — Frontend prototype

- [ ] Landing, analyze, processing, result, and error/not-found states exist.
- [ ] Navigation and primary interactions work.
- [x] YouTube link entry and client-side URL validation work for the prototype.
- [x] Mock data is clearly identified.
- [ ] Mobile layout is usable.
- [x] No out-of-scope feature is presented as functional.

## Phase 4 — Magic Chords analysis integration

**Status:** LIVE INTEGRATION IMPLEMENTED AND VERIFIED WITH A REAL YOUTUBE URL. Magic Chords is the approved initial provider (D-007/D-012). No in-house engine work is required.

- [x] Magic Chords calls run only in the Express backend. The browser calls only SongKeyFinder endpoints.
- [x] The provider adapter isolates Magic Chords request, response, and error handling from routes and UI.
- [x] Asynchronous submit, poll, and result retrieval are tested with a mocked provider.
- [ ] Documented errors 400, 404, 409, 413, 415, 429, and 503 map to stable application errors with user-friendly messages, and tests cover each one.
- [ ] HTTP 429 handling respects `Retry-After` and does not trigger repeated submissions.
- [ ] Best-effort, per-instance limits are implemented and documented. No claim of exact provider-wide enforcement is made (D-008).
- [ ] Polling and submission behavior stays within the documented provider limits under test.
- [x] SongKeyFinder access tokens expire after 2 hours. Expired and tampered tokens are rejected in tests (D-009).
- [x] Provider job IDs never appear in browser responses or client code.
- [x] Returned data is validated. Optional mode, confidence, and alternative fields are displayed only when returned.
- [x] A live smoke test with a real YouTube URL confirmed asynchronous processing and a usable key result.
- [x] Provider limits, licensing conditions, and undocumented optional fields are recorded in the documentation.
- [ ] Export and transcription endpoints are excluded unless the product owner approves a scope change.
- [ ] No in-house engine, held-out in-house dataset, database, Redis, or queue is required.
- [ ] No accuracy claim is published without a measurement method approved by the product owner.

## Phase 5 — API

- [ ] Health endpoint works.
- [ ] Analyze endpoints follow the finalized Phase 4 contract and validate untrusted input server-side.
- [ ] Response and error schemas, with stable error codes, are documented.
- [ ] Provider-job and URL handling are safe on success and failure; file upload is deferred.
- [ ] URL and provider-input limits are enforced server-side. Any future file-upload limits require a separate scope decision.
- [ ] CORS is restricted to approved origins. The current starter uses wildcard CORS.
- [ ] API tests pass.

## Phase 6 — Integration

- [x] Frontend submits a real supported YouTube link.
- [x] Processing state is truthful and explains the long-running work.
- [x] Actual backend result appears.
- [x] Errors are handled without crashing and include stable codes.
- [x] Prototype mocks are not used in the default production path.

## Phase 7 — Quality/security

- [ ] Unit, integration, and end-to-end tests run.
- [ ] Upload protections are enabled.
- [ ] Best-effort rate-limit safeguards are documented as per-instance, with upstream 429 handling tested (D-008).
- [ ] CORS is restricted to approved origins.
- [ ] Secrets are managed outside source control.
- [ ] Logs avoid unnecessary personal data and audio contents.
- [ ] Accessibility and responsive checks completed.
- [ ] No unresolved release-blocking critical/high issues.

## Phase 8 — Deployment

- [x] Render selected as the deployment host; service `song-key-finder-portfolio` tracks `main` and is verified for Express compatibility.
- [x] Frontend and API are deployed; the live site and `/api/ping` have been verified.
- [ ] Production environment variables are correct.
- [ ] Production CORS and health checks work.
- [ ] Real audio completes the production journey.
- [ ] Failure paths are tested.
- [ ] Hosting resource limits and costs are understood.
- [ ] Polling, request timeouts, and request body size limits are verified on the selected host.
- [ ] The shared Magic Chords quota is accepted by the product owner for production.

## Phase 9 — Release

- [ ] All MVP acceptance criteria are satisfied.
- [ ] Known limitations are documented.
- [ ] User-facing guidance is ready.
- [ ] Rollback/recovery plan is documented.
- [ ] Magic Chords terms are verified for the intended deployment (commercial use, third-party integration, YouTube URL processing, other restrictions), per D-007.
- [ ] Product owner approves public release.
