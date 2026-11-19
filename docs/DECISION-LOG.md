# SongKeyFinder Decision Log

## D-012 — Live Magic Chords integration approved

- Date: 2026-11-20
- Status: APPROVED
- Decision: Use Magic Chords as the live MVP analysis provider for public YouTube video links. The Express backend submits and polls Magic Chords jobs; the browser communicates only with SongKeyFinder.
- Output: Display the provider's returned key and mode, and display confidence or alternatives only when present. These values are estimates and are not independent accuracy claims.
- Consequence: The core YouTube-link journey is live and no longer mock-only. Deployment, production CORS, rate safeguards, operational verification, and release approval remain separate gates.
- Approver: Product owner (instruction dated 2026-11-20).

## D-010 — YouTube links are the MVP input

- Status: PROPOSED
- Decision: The current MVP accepts YouTube video links only. WAV/MP3 file selection and upload are deferred and are not part of the current Phase 3 prototype or the next integration work.
- Constraint: YouTube processing must use a compliant, authorized audio-access method. URL validation and mock results do not constitute audio access. No downloader, extractor, DRM bypass, or circumvention is permitted.
- Consequence: Phase 3 is evaluated against link entry, client-side URL validation, truthful mock processing, result/error states, and responsive UX. Phase 4 must validate provider URL support and licensing before real processing is enabled.

Record material decisions here. Newest decisions go at the top. Only decisions explicitly approved by the product owner are marked APPROVED.

## D-011 — MVP governance checkpoint: prototype complete, real analysis gated
- Date: 2026-11-20
- Status: APPROVED
- Decision: The current deliverable is a governed YouTube-link prototype with a tested mocked server contract. It is not presented as a real analysis MVP. Real provider calls, frontend API integration, deployment, and public release remain blocked until Magic Chords terms and authorized YouTube processing are clarified and the release checklist is satisfied.
- MVP remains limited to: one YouTube video link, estimated key/mode when verified provider fields support them, honest uncertainty/error states, and no accounts, library, uploads, chords, BPM, or transposition.
- Consequence: Documentation and acceptance criteria must distinguish mocked implementation from live-provider completion. No accuracy, licensing, or production-readiness claim may be made from the mocked flow.
- Approver: Pending product-owner confirmation.

> Superseded for the provider-integration status by D-012. The release gates in D-011 remain applicable.

## D-009 — SongKeyFinder access-token lifetime: 2 hours
- Date: 2026-11-16
- Status: APPROVED
- Decision: SongKeyFinder-managed access tokens for job status and results expire two hours after issue. Expired tokens grant no access to job information or results. Expiry is checked on every protected request.
- Scope: This is SongKeyFinder's own token lifetime. It is not Magic Chords' job or result retention, which is undocumented. Do not state that Magic Chords keeps a job for two hours.
- Rationale: Bounds how long a client can reach a provider job after submission, without adding user accounts or a session system.
- Consequence: The repository has no existing token mechanism, and D-002 excludes authentication. The planned token is a stateless capability token issued by the Express backend. It does not identify a user. Stateless tokens cannot be revoked before expiry. Implementation requires Phase 4 authorization.
- Approver: Product owner (instruction dated 2026-11-16).

## D-008 — Best-effort rate-limit safeguards without shared storage
- Date: 2026-11-16
- Status: APPROVED
- Decision: Limit submissions and concurrent jobs with best-effort, per-instance in-memory safeguards where practical. Respect Magic Chords' documented rate-limit headers and `Retry-After`. Show a clear, user-friendly message when the provider limit is reached. Avoid unnecessary polling and repeated job submissions. Do not add a database, Redis, or queue to enforce these limits.
- Limitation: In-memory counters are per process or instance. They reset on restart and are not shared across serverless instances. SongKeyFinder cannot guarantee exact enforcement of provider-wide limits and must not claim it does.
- Provider limits (documented 2026-11-16, re-verify before implementation): 12 job submissions per hour per client; 2 concurrent running jobs per client; 30 status, result, or export reads per minute per client. Anonymous clients are identified by IP address. Responses over the limit return HTTP 429 with `Retry-After`.
- Shared quota: Because the SongKeyFinder backend is the provider client, these limits apply to all SongKeyFinder users together if the backend's requests share one outgoing IP address. The behavior across several outgoing IP addresses is unverified.
- Rationale: Accepts shared upstream quota for the MVP without adding shared infrastructure.
- Approver: Product owner (instruction dated 2026-11-16).

## D-007 — Magic Chords as the initial analysis provider; in-house engine removed from Phase 4
- Date: 2026-11-16
- Status: APPROVED
- Decision: Magic Chords (https://magic-chords.dev/api) is SongKeyFinder's initial analysis provider. The Express backend communicates with it through a provider adapter. The browser never calls Magic Chords directly.
- Architecture: Frontend → SongKeyFinder Express backend → analysis provider adapter → Magic Chords API. Provider-specific requests, responses, and errors stay inside the adapter, so another provider can be added later through a new approved decision without redesigning the frontend.
- In-house engine: The in-house audio engine deliverables are removed from active Phase 4 scope. These are chroma feature extraction, a key-profile baseline, an in-house held-out evaluation dataset, and any exit gate that requires building or evaluating an in-house chord or key engine. An in-house engine may be recorded as a possible future alternative or research project only.
- Supersedes: The in-house engine deliverables and exit gate in the previous Phase 4 of `docs/MASTER-ROADMAP.md`; the "Audio engine" responsibilities in `docs/SYSTEM-ARCHITECTURE.md`; and the in-house engine rules in `AGENTS.md`.
- Does not change: D-003. Magic Chords documents YouTube URLs as an input capability, but that is not permission to use YouTube content. Real YouTube processing stays disabled until a compliant, authorized access method and provider terms are confirmed.
- Licensing condition: The product owner confirmed Magic Chords as the intended MVP provider and approved proceeding with the live integration. Final public deployment still requires recording the applicable provider terms, attribution/retention requirements, and any production restrictions.
- Output scope: The provider documents chords, tempo, key, and structure. It does not document mode, confidence, or alternative candidates. Chord detection and BPM detection are excluded from MVP, so chords, tempo, and structure must not be displayed unless the product owner approves a scope change.
- Accuracy: SongKeyFinder has not measured provider accuracy. No accuracy claim may be published until a measurement method is approved by the product owner.
- Rationale: The product owner approved this direction to validate the product path before building and evaluating an in-house engine.
- Approver: Product owner (instruction dated 2026-11-16).

## D-006 — Candidate hosting platforms: Vercel and Netlify
- Date: 2026-11-16
- Status: APPROVED (candidate shortlist only; no hosting platform is selected or deployed)
- Decision: Vercel and Netlify are the candidate platforms for production hosting in Phase 8. Selecting a platform and deploying to production each require a separate product-owner approval.
- Rationale: The product owner stated that both platforms can be used in the future because of Builder.io. Builder's deploy rule (`.builder/rules/deploy-app.mdc`) describes deployment through Netlify or Vercel.
- Consequence: Each candidate must be verified against the integrated Express server, upload-size limits, request timeouts, temporary-file handling, environment variables, and cost before selection. The repository already contains starter Netlify files (`netlify.toml` and `netlify/functions/api.ts`, which wraps the Express app with `serverless-http`); these have not been verified for this application. No Vercel configuration exists. Render, listed in D-004, is not a current candidate.
- Approver: Product owner (instruction dated 2026-11-16).

## D-005 — Express-based application architecture
- Date: 2026-11-16
- Status: APPROVED
- Decision: Use React 18 + TypeScript + Vite for the frontend and the integrated Node.js + Express 5 server for the API, in one repository with `client/`, `server/`, and `shared/`. Do not create `apps/web`, `apps/api`, or a separate FastAPI service.
- Supersedes: The Python, FastAPI, and `apps/` parts of D-004, and the Python engine and API references in D-001.
- Rationale: The Express architecture is implemented, type-checked, and tested. `AGENTS.md` requires product-owner approval before introducing another backend framework.
- Consequence: The audio-analysis implementation approach is decided in the audio-engine phase. Any separate service requires new approval.
- Approver: Product owner (instruction dated 2026-11-16).

## D-001 — Product-first development strategy
- Status: APPROVED
- Decision: Build the frontend experience and prototype first, then implement the Python engine and API, integrate, test, and deploy.
- Rationale: Establish the product experience early while keeping integration governed by shared requirements and an agreed API contract.
- Consequence: Frontend mock data must be clearly identified and later replaced with real engine output.
- Note: The Python engine and API references in this decision are superseded by D-005. The in-house engine referenced in the Phase 4 work is superseded by D-007.

## D-002 — MVP excludes accounts and song library
- Status: APPROVED
- Decision: No login, Supabase Auth/database, saved library, or song management in the MVP.
- Rationale: Keep the first release focused on YouTube-link processing and key detection.
- Consequence: No database is required for the initial MVP unless a new approved requirement emerges.

## D-003 — YouTube analysis is conditional
- Status: APPROVED
- Decision: Do not implement YouTube downloading/extraction unless an authorized, compliant audio-access method is confirmed.
- Rationale: A URL does not itself grant rights or technical permission to retrieve audio.
- Consequence: YouTube link processing is the primary MVP input under D-010, but no processing may be enabled until the compliant access method and provider terms are confirmed.
- Reaffirmed by D-007 and D-010: The Magic Chords provider does not by itself grant permission to submit YouTube URLs.

## D-004 — Initial technology baseline
- Status: SUPERSEDED by D-005. The Python, FastAPI, librosa, and `apps/` parts were not adopted.
- Decision: React + TypeScript + Vite; Python + FastAPI; librosa + NumPy + SciPy; one GitHub repository.
- Consequence: Revisit only with documented evidence and product-owner approval.

## Decision template
### D-XXX — Short title
- Date:
- Status: PROPOSED / APPROVED / REJECTED / SUPERSEDED
- Decision:
- Alternatives considered:
- Rationale:
- Benefits:
- Drawbacks/risks:
- Cost/security/maintenance implications:
- Reversibility:
- Approver:
