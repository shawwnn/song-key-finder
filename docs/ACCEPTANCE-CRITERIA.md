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
- [ ] File selection and client-side validation work.
- [ ] Mock data is clearly identified.
- [ ] Mobile layout is usable.
- [ ] No out-of-scope feature is presented as functional.

## Phase 4 — Audio engine

- [ ] Supported formats decode in the target environment.
- [ ] Key/mode pipeline is implemented and unit-tested.
- [ ] Evaluation dataset has known labels and lawful usage.
- [ ] Held-out evaluation is performed.
- [ ] Accuracy and confusion patterns are documented.
- [ ] Confidence semantics and limitations are documented.

## Phase 5 — API

- [ ] Health endpoint works.
- [ ] Analyze endpoint validates and processes a real file.
- [ ] Response and error schemas are documented.
- [ ] Temporary files are cleaned up on success and failure.
- [ ] Size, duration, and content validation are enforced server-side.
- [ ] API tests pass.

## Phase 6 — Integration

- [ ] Frontend submits a real supported audio file.
- [ ] Processing state is truthful.
- [ ] Actual backend result appears.
- [ ] Errors are handled without crashing.
- [ ] Prototype mocks are not used in production.

## Phase 7 — Quality/security

- [ ] Unit, integration, and end-to-end tests run.
- [ ] Upload protections and rate limiting are enabled.
- [ ] CORS is restricted to approved origins.
- [ ] Secrets are managed outside source control.
- [ ] Logs avoid unnecessary personal data and audio contents.
- [ ] Accessibility and responsive checks completed.
- [ ] No unresolved release-blocking critical/high issues.

## Phase 8 — Deployment

- [ ] Host selected from the candidates (Vercel or Netlify, D-006) and verified for Express server compatibility.
- [ ] Frontend and API are deployed.
- [ ] Production environment variables are correct.
- [ ] Production CORS and health checks work.
- [ ] Real audio completes the production journey.
- [ ] Failure paths are tested.
- [ ] Hosting resource limits and costs are understood.

## Phase 9 — Release

- [ ] All MVP acceptance criteria are satisfied.
- [ ] Known limitations are documented.
- [ ] User-facing guidance is ready.
- [ ] Rollback/recovery plan is documented.
- [ ] Product owner approves public release.
