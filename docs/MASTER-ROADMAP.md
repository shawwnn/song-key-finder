# SongKeyFinder — Master Roadmap

## Approved strategy: Product-first
Build and validate the user experience before completing the audio engine, while agreeing on interfaces and constraints early enough to avoid rework.

### Phase 0 — Product governance
**Status:** COMPLETE — approved by the product owner.
**Deliverables:** product scope, user flow, architecture baseline, design system, AI workflow, decision log, acceptance criteria, repository instructions.
**Exit gate:** product owner approves the MVP boundary, technology baseline, and working rules.

### Phase 1 — Project foundation
**Status:** COMPLETE — approved by the product owner. Open items carried forward: Codex access, skills placement in `.agents/skills/`, and review of the tracked `.env` file.
**Deliverables:** GitHub repository, target folder structure, React/Vite app, Node.js + Express server, Builder connection, Codex access, skills placement.
**Exit gate:** local frontend and Express server start; tools access the same repository; no secrets are committed.

### Phase 2 — Frontend design system
**Deliverables:** tokens, typography, color system, layout rules, responsive behavior, buttons, cards, form controls, feedback states, reusable components.
**Exit gate:** design system is documented and implemented in a small representative component set.

### Phase 3 — Complete frontend prototype
**Deliverables:** landing, analyze, processing, result, error/not-found states, working navigation, upload interaction, responsive layouts, clearly identified mocked analysis.
**Exit gate:** full user journey works with mock data; no control falsely claims to perform real analysis.

### Phase 4 — Audio engine
**Deliverables:** audio loading, preprocessing, chroma features, key-profile baseline, uncertainty/alternatives, unit tests, evaluation dataset and report.
**Exit gate:** reproducible evaluation on a held-out set with documented limitations. Product owner approves the performance target based on measured baseline.

### Phase 5 — Express API
**Deliverables:** health endpoint, analyze endpoint, schemas, validation, temporary-file cleanup, stable errors, tests, CORS configuration.
**Exit gate:** API can process supported audio and return a documented response safely.

### Phase 6 — Frontend/backend integration
**Deliverables:** API client, real upload flow, processing state, result rendering, retry/error handling, removal of prototype-only mock path from production.
**Exit gate:** real audio upload through browser returns actual engine output.

### Phase 7 — Quality and security
**Deliverables:** frontend/backend/e2e tests, upload hardening, rate limiting, logging, accessibility, performance review, dependency review.
**Exit gate:** no unresolved critical/high release-blocking defects; test evidence documented.

### Phase 8 — Deployment
**Deliverables:** production frontend and API on the selected host (candidates: Vercel or Netlify, see D-006), environment configuration, health monitoring, CORS, resource limits, operational notes.
**Exit gate:** production end-to-end test succeeds using real audio.

### Phase 9 — MVP release
**Deliverables:** release checklist, known limitations, user-facing guidance, rollback plan, tagged release.
**Exit gate:** product owner explicitly approves public release.

## Later releases (not MVP)
Potential future work includes compliant YouTube-source integration, accounts, saved-song library, chord detection, BPM, transposition, and native mobile apps. Each requires a separate scope and decision approval.
