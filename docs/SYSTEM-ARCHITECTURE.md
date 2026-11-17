# System Architecture — Baseline

## Approved baseline
- Frontend: React 18 + TypeScript + Vite, with React Router 6 (SPA) and TailwindCSS 4 (D-005).
- Backend: Node.js + Express 5, integrated with the Vite development server (`server/index.ts`) (D-005). Express is the only backend foundation.
- Validation and tests: Zod and Vitest.
- Shared code: `shared/` for types used by client and server.
- Repository: one Git repository with `client/`, `server/`, and `shared/`. Do not create `apps/web`, `apps/api`, or a FastAPI service.
- Analysis provider: Magic Chords (D-007), called only by the Express backend through a provider adapter. The in-house audio engine is not part of Phase 4.
- Hosting: candidates are Vercel and Netlify (D-006). Final selection is a Phase 8 product-owner decision. Neither has been verified for the Express server, asynchronous polling, request timeouts, or upload size limits.

The Python, FastAPI, librosa, and `apps/` structure in D-004 are superseded by D-005. The in-house engine deliverables that appeared in the previous Phase 4 are superseded by D-007.

## Logical architecture
Browser UI → SongKeyFinder Express API → analysis provider adapter → Magic Chords API

- The browser never calls Magic Chords. Its cross-origin access is disabled by default, and provider job IDs must stay on the server.
- The adapter is the only module that knows Magic Chords endpoints, payloads, and error codes. Routes and the frontend use SongKeyFinder types.

## Responsibilities
### Frontend
- User interaction, client-side input checks for usability, processing state, and result and error display.
- Calls SongKeyFinder endpoints only, through a service module in `client/lib/`.
- Displays only fields the backend returns. Prototype mock data stays clearly labeled until Phase 6 removes it from production.

### Express API
- Validates untrusted input (URL format and, if uploads are approved, size and content).
- Issues and verifies SongKeyFinder access tokens with a 2-hour lifetime (D-009). These tokens are not user authentication.
- Replaces provider job IDs with opaque tokens. Provider job IDs are never returned to the browser.
- Applies best-effort per-instance limits (D-008) and handles upstream HTTP 429 responses, including `Retry-After`.
- Returns stable, documented error codes. Does not expose stack traces or internal paths.
- CORS: the current starter uses wildcard `cors()` in `server/index.ts`. Restrict it to approved origins before any analysis endpoint is deployed (Phase 5 and Phase 7).

### Analysis provider adapter (server only)
- Owns Magic Chords request formats, response mapping, timeouts, and error translation.
- Keeps provider-specific logic in one server module so another provider can replace it through a new approved decision.

### Magic Chords (external provider)
Documented behavior (official API page, reviewed 2026-11-16; re-verify before implementation):
- Asynchronous workflow: submit a job, receive a `job_id`, poll status, then retrieve the result.
- Endpoints under `/api/v1/`: `analyze` (multipart upload), `analyze/url`, `jobs/{job_id}`, `jobs/{job_id}/result`, `jobs/{job_id}/export?format=…`, and `limits`. Transcription endpoints are documented but outside approved scope.
- Limits per client: 12 job submissions per hour, 2 concurrent running jobs, and 30 status, result, or export reads per minute. Anonymous clients are identified by IP address. Over-limit responses return HTTP 429 with `Retry-After`. Responses also carry `X-RateLimit-*` headers.
- Documented errors: 400 (invalid request), 404 (unknown job), 409 (job unfinished or not exportable), 413 (upload too large), 415 (unrecognized audio), 429 (rate or concurrency limit), and 503 (temporarily unavailable because the quota backend is down).
- YouTube URLs are the approved MVP input (D-010 and confirmed D-011–D-014 context). This is a product decision, not permission to bypass platform controls; real processing still requires a compliant, authorized access method and verified provider terms.
- Documented output includes chords, words, tempo, and key.

Not documented (must not be assumed):
- Authentication or API key requirement. None is documented.
- Supported audio formats, maximum upload size, and maximum duration.
- Job and result retention or expiry duration.
- Job ID format and the complete response schema.
- A `mode` field, confidence values, and alternative key candidates.
- Whether processing a URL downloads media.

## Application API contract (provisional)
The paths below are provisional and will be finalized in Phase 4 and Phase 5. The earlier `POST /api/v1/analyze` path is withdrawn because it duplicates Magic Chords path names and could be mistaken for a passthrough.

- `POST /api/analyze` — submits input for analysis and returns an opaque SongKeyFinder access token.
- `GET /api/analyze/:token` — returns the job status and, when complete, the result. The token expires two hours after issue.

Illustrative completed response (fields are not guaranteed until verified against live provider output):
```json
{
  "status": "completed",
  "result": {
    "key": "G",
    "mode": "major",
    "display_name": "G Major"
  }
}
```

Confidence and alternative candidates are product requirements (see `docs/PRODUCT-SCOPE.md`). They are omitted from the sample because Magic Chords does not document them. They appear in the API only if verified or approved under a separate decision.

Error responses use `{ "error": { "code": "...", "message": "..." } }`. Stable codes are defined in Phase 4.

## Processing model
- Asynchronous, as required by Magic Chords. The backend submits the job and returns a SongKeyFinder token. The client polls SongKeyFinder, and SongKeyFinder polls Magic Chords only when needed.
- Polling frequency must keep reads within the 30-per-minute quota, which is shared across users (see below).
- No queue, worker, or background job system is part of the design (D-008). If a job cannot complete within the hosting request timeout, the approach must be revisited and approved first.

## Access tokens (D-009)
- Lifetime: two hours from issue. Expiry is checked on every protected request.
- Contents: the provider job ID, encrypted with a server-side secret. The secret is a planned environment variable and is not yet defined in `.env.example`.
- Limitation: stateless tokens cannot be revoked before expiry.
- These tokens are not Magic Chords job retention. Magic Chords' job and result expiry is undocumented.

## Rate limits and quota (D-008)
- Safeguards are best-effort and per instance. Counters reset on restart and are not shared across serverless instances.
- SongKeyFinder does not guarantee exact provider-wide enforcement.
- Shared quota: anonymous limits are per IP address. The SongKeyFinder backend is the provider client, so if its requests share one outgoing IP address, the documented limits apply to all users together (12 submissions per hour, 2 concurrent jobs). The behavior across several outgoing IP addresses is unverified.
- Required behavior: respect `Retry-After` and `X-RateLimit-*` headers, show a clear user message on 429, and avoid unnecessary polling and repeated submissions.

## Data handling
- No account or song database in the MVP (D-002).
- Audio and URLs sent to Magic Chords leave SongKeyFinder's control. Magic Chords' terms say temporary files are removed after processing or expiry and refer to a Privacy Policy. That policy has not been reviewed, and retention periods are undocumented.
- Magic Chords may record client IP addresses for abuse prevention (documented).
- SongKeyFinder keeps no persistent job history. Its access tokens expire after two hours.
- Do not log raw audio, provider job IDs, access tokens, or provider secrets.
- Delete any SongKeyFinder-side temporary audio after success and failure, if uploads are buffered on the server.

## Licensing and commercial use
- Verify before commercial deployment: commercial use, third-party application integration, YouTube URL processing, and other restrictions (D-007).
- Terms reviewed 2026-11-16 (summary of the terms page, not a legal review): they describe personal, educational, and non-commercial creative work; do not expressly permit commercial use; do not address third-party application integration; do not name YouTube or other platforms; do not state whether processing downloads media; describe the service as best-effort and as-is; and state no attribution requirement.
- Whether a publicly accessible SongKeyFinder deployment fits within these terms is unresolved. A product-owner decision and legal review are required before public deployment.

## Hosting
- Candidates: Vercel and Netlify (D-006).
- The starter `netlify.toml` builds the client with `npm run build:client` and routes `/api/*` to `netlify/functions/api.ts`, which wraps the Express app with `serverless-http`. This is not verified for this application.
- No Vercel configuration exists.
- Builder's `builder.config.json` specifies `pnpm run build` and output `dist/spa`. It does not establish how Express runs in production.
- To verify on the selected host: Express compatibility, polling behavior, request timeouts, request body size limits, temporary storage, environment variables, and outgoing IP behavior (relevant to the shared quota).

## Unresolved items
These cannot be verified from the repository or the provider documentation. They are not guessed.
1. **Mode:** The product promise requires major/minor mode, but Magic Chords does not document a mode field. Phase 4 must verify live output or the product owner must choose an alternative.
2. **Confidence and alternatives:** Not documented by the provider. The product owner must decide whether to show them, use another method, or omit them.
3. **Chords, tempo, and structure:** Returned by the provider but excluded from MVP. They must not be displayed without a scope approval.
4. **Remote URL submission:** YouTube is the only approved MVP URL input. Non-YouTube URL submission is out of scope unless separately approved. Real YouTube processing remains gated by compliant access and provider-term verification.
5. **Uploads:** Accepted formats, maximum size, and duration are undocumented. Upload limits require approval under AGENTS.md.
6. **Shared quota:** The product owner must accept the shared per-IP quota for the deployment.
7. **Licensing:** Commercial use, third-party integration, and YouTube processing are unverified. Public deployment fit is unresolved.
8. **Token secret:** The secret for encrypting access tokens must be provided by the deployment environment. Its name and deployment setup are not yet defined.
9. **Environment file tracking:** `.gitignore` contains `!.env`, which re-includes `.env` in version control. The tracked `.env` holds a Builder key and a ping message. The Phase 1 secrets item remains open per the product owner's deferral. Revisit before any provider or token secret is stored locally.
10. **CORS:** The current starter uses wildcard CORS. It must be restricted before deployment of any analysis endpoint.
11. **Hosting:** Vercel and Netlify are unverified for this application (see Hosting).

## Architecture decisions requiring approval
- Database, persistent storage, or authentication (none in the MVP).
- Queue or background job infrastructure.
- Any analysis provider other than Magic Chords.
- Non-YouTube remote URL ingestion and any unauthorized YouTube retrieval.
- Hosting change or paid infrastructure.
- Upload limits and retention changes.
- Export, transcription, or display of chords, tempo, or structure.
- Any new public product capability.
