# SongKeyFinder — Master Roadmap

## Approved strategy: Product-first
Build and validate the user experience before completing the audio engine, while agreeing on interfaces and constraints early enough to avoid rework.

### Phase 0 — Product governance
**Status:** COMPLETE — approved by the product owner.
**Deliverables:** product scope, user flow, architecture baseline, design system, AI workflow, decision log, acceptance criteria, repository instructions.
**Exit gate:** product owner approves the MVP boundary, technology baseline, and working rules.

### Phase 1 — Project foundation
**Status:** COMPLETE — approved by the product owner. Open items carried forward: Codex access and skills placement in `.agents/skills/`.
**Deliverables:** GitHub repository, target folder structure, React/Vite app, Node.js + Express server, Builder connection, Codex access, skills placement.
**Exit gate:** local frontend and Express server start; tools access the same repository; no secrets are committed.

### Phase 2 — Frontend design system
**Deliverables:** tokens, typography, color system, layout rules, responsive behavior, buttons, cards, form controls, feedback states, reusable components.
**Exit gate:** design system is documented and implemented in a small representative component set.

### Phase 3 — Complete frontend prototype
**Deliverables:** landing, analyze, processing, result, error/not-found states, working navigation, YouTube-link interaction, responsive layouts, clearly identified mocked analysis.
**Exit gate:** full user journey works with mock data; no control falsely claims to perform real analysis.

### Phase 4 — Magic Chords analysis integration
**Status:** MOCKED INTEGRATION IMPLEMENTED; LIVE PROVIDER BLOCKED BY TERMS CLARIFICATION. Magic Chords is the approved initial analysis provider (D-007). The in-house engine deliverables from the earlier Phase 4 are removed from active scope.
**Deliverables:** provider adapter in the Express backend; asynchronous submit, poll, and result workflow for YouTube-link input; mapping of documented Magic Chords errors (400, 404, 409, 413, 415, 429, 503) to stable application errors; best-effort per-instance rate-limit safeguards that respect `Retry-After` (D-008); SongKeyFinder access tokens with a 2-hour lifetime (D-009) and no provider job IDs exposed to the browser; validation of returned analysis data; tests with a mocked provider; documentation of provider limits, licensing conditions, and undocumented fields. File upload is deferred. YouTube URL submission is in scope only after the compliant, authorized access method and provider terms are verified. Export and transcription are not in scope unless the product owner approves them.
**Exit gate:** the integration works reliably within the documented provider capabilities and the approved architecture. Mocked-provider tests cover success and every documented error. Expired and tampered tokens are rejected. Provider job IDs never reach the browser. An approved live smoke test confirms the response fields the product depends on. Licensing conditions are documented. No in-house engine comparison or in-house held-out dataset is required.

### Phase 5 — Express API
**Deliverables:** health endpoint, finalized YouTube-link analyze endpoint schemas built on the Phase 4 adapter, validation, safe provider-job handling, stable documented error codes, tests, CORS restricted to approved origins.
**Exit gate:** API returns documented responses safely for the full Phase 4 workflow.

### Phase 6 — Frontend/backend integration
**Deliverables:** API client, real YouTube-link flow, processing state, result rendering, retry/error handling, removal of prototype-only mock path from production.
**Exit gate:** a real audio submission through the browser returns actual Magic Chords output, displayed without fields the provider did not return.

### Phase 7 — Quality and security
**Deliverables:** frontend/backend/e2e tests, URL/provider-input hardening, best-effort rate-limit safeguards and upstream 429 handling (D-008), logging without provider job IDs or audio, accessibility, performance review, dependency review.
**Exit gate:** no unresolved critical/high release-blocking defects; test evidence documented.

### PWA readiness track — planned enhancement
**Status:** PWA-1 and the implementation portions of PWA-2/PWA-3 completed 2026-12-01; browser-level PWA-4 verification remains.
**Scope:** Keep the existing React/Vite/Express architecture. Add a web app manifest, theme metadata, icon exports based on the existing navbar `BrandMark`, explicit SPA/deep-link deployment routing, a minimal static-shell service worker, an honest offline state, and browser-level verification. Do not cache analysis requests, Supabase data, tokens, or provider results by default.
**Sequence:** PWA-1 install metadata and icons; PWA-2 deployment and route verification; PWA-3 minimal offline shell; PWA-4 manifest/service-worker tests, accessibility, performance, and offline verification.
**Decision gate:** Treat PWA work as a release gate only if the product owner explicitly includes installability/offline behavior in MVP acceptance. Adding a new PWA dependency or caching private data requires a separate review.
**Exit gate:** installed launch works on the selected host, deep links resolve, static shell/offline behavior is truthful, private API data is not unintentionally cached, and browser-level checks are documented.

### Phase 8 — Deployment
**Status:** DEPLOYED TO RENDER; operational and release gates remain.
**Deliverables:** production frontend and API on Render service `song-key-finder-portfolio`, environment configuration, health monitoring, CORS, resource limits, verified polling and request-timeout behavior, shared Magic Chords quota accepted by the product owner, operational notes.
**Exit gate:** production end-to-end test succeeds using real audio.

### Phase 9 — MVP release
**Deliverables:** release checklist, known limitations, user-facing guidance, rollback plan, tagged release.
**Exit gate:** product owner explicitly approves public release.

## Later releases (not MVP)
Potential future work includes file upload, accounts, saved-song library, chord detection, BPM, transposition, and native mobile apps. Each requires a separate scope and decision approval.
