# System Architecture — Baseline

## Approved baseline (D-005)
- Frontend: React 18 + TypeScript + Vite, with React Router 6 and TailwindCSS 4.
- Backend: Node.js + Express 5, integrated with the Vite development server (`server/index.ts`).
- Shared code: `shared/` for types used by both client and server.
- Repository: one Git repository with `client/`, `server/`, and `shared/`. Do not create `apps/web` or `apps/api`.
- Audio analysis: implementation approach to be decided during the audio-engine phase, per `AGENTS.md`.
- Hosting: candidates are Vercel and Netlify (D-006). Final selection is a Phase 8 product-owner decision.

The Python, FastAPI, librosa, and `apps/` structure in D-004 are superseded. Hosting capacity, pricing, and compatibility with the Express server have not been verified for Vercel or Netlify. Confirm them before production.

## Logical architecture
Browser UI → Express analyze endpoint → validation/orchestration → audio engine → structured result → browser UI.

## Responsibilities
### Frontend
- User interaction, file selection, client-side validation, processing state, result/error display.
- API calls live in a service module, not scattered across page components.
- Mock results are prototype-only and must not be mistaken for real analysis.

### API
- Request validation and size/duration enforcement.
- Temporary-file lifecycle.
- Calls the audio engine.
- Returns stable response and error schemas.
- CORS and rate limiting.

### Audio engine
- Audio decoding and preprocessing.
- Chroma feature extraction.
- Key/mode candidate ranking.
- Uncertainty estimation.
- Independent tests and evaluation.

## Initial API contract (proposed)
`POST /api/v1/analyze` — multipart upload field `file`.

Successful response (illustrative):
```json
{
  "status": "completed",
  "result": {
    "key": "G",
    "mode": "major",
    "display_name": "G Major",
    "confidence": 0.82,
    "alternatives": [
      {"key": "E", "mode": "minor"}
    ]
  }
}
```

Error response (illustrative):
```json
{
  "error": {
    "code": "UNSUPPORTED_FORMAT",
    "message": "Please upload a supported audio file."
  }
}
```

The confidence value is not automatically a calibrated probability. Its meaning must be defined and tested. The final schema must be agreed by frontend and backend before integration.

## Processing model
Start with synchronous processing only if benchmarked duration and hosting limits support it. If analysis exceeds request/hosting limits, propose a durable job model and obtain approval before adding a queue or worker infrastructure.

## Data handling
- No account or song database in MVP.
- Uploaded audio is temporary.
- Delete temporary audio after success and failure.
- Do not log raw audio or unnecessary user data.

## Architecture decisions requiring approval
- Database or persistent storage.
- Authentication.
- Queue/background job infrastructure.
- External audio provider or remote URL fetching.
- Hosting change or paid infrastructure.
- New public product capability.
