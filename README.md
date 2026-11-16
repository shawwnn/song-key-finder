# SongKeyFinder

SongKeyFinder is an audio-analysis web app that estimates a song's musical key and mode.

## Project ownership
- **Project name:** SongKeyFinder
- **Developer:** ShawnDev
- **GitHub:** https://github.com/shawwnn
- **Purpose:** Provide a clear, honest way to estimate the key and mode of user-provided audio, with confidence and limitations communicated to the user.
- **Current state:** The repository contains a frontend prototype that shows clearly labeled mock results. The audio-analysis engine is not implemented yet.

## Current strategy
**Product-first development:** establish governance and the frontend experience first, then implement the audio engine and API, integrate, test, and deploy.

## MVP boundary
The first release focuses on user-provided WAV/MP3 audio, key and mode estimation, uncertainty communication, and a reliable upload-to-result flow. Authentication, saved libraries, chord/BPM tools, transposition, and native apps are out of scope.

YouTube analysis is conditional on a compliant and authorized audio-access method. No unauthorized downloading or extraction is permitted.

## Repository layout
```text
client/           # React SPA: pages, components, hooks, lib
server/           # Express server integrated with Vite (index.ts, routes/)
shared/           # Types shared by client and server
docs/             # Product, architecture, decision, and acceptance documents
.agents/skills/   # Intended project skills directory (not yet created)
.builder/         # Builder.io rules
```
Do not create `apps/web`, `apps/api`, or a separate FastAPI service. See decision D-005 in `docs/DECISION-LOG.md`.

## Source of truth
GitHub is the canonical source repository. Builder.io and Codex must work against the same repository and follow `AGENTS.md` plus the relevant documents in `docs/`.

## Before implementation
Read:
1. `AGENTS.md`
2. `docs/MASTER-ROADMAP.md`
3. `docs/PRODUCT-SCOPE.md`
4. `docs/AI-WORKFLOW.md`
5. The document relevant to your assigned task

## Third-party services and integrations

### Magic Chords (not integrated)
- **Provider:** Magic Chords, an independent third-party music analysis API provider. It is not developed or maintained by SongKeyFinder.
- **Official website:** https://magic-chords.dev
- **API documentation:** https://magic-chords.dev/api
- **Role in SongKeyFinder:** A candidate external provider for chord and key analysis. It is not integrated. The current prototype uses mock data only and makes no requests to Magic Chords. Integration requires product-owner approval under the external data provider decision gate in `AGENTS.md`. Sending YouTube URLs to this provider also depends on the conditions in decision D-003 in `docs/DECISION-LOG.md`.
- **Documented API limitations** (as published on the API documentation page; re-verify before relying on them):
  - Analysis is asynchronous: a job is submitted, its status is polled, and the result is fetched after processing completes.
  - Anonymous clients are rate-limited per IP address: 12 job submissions per hour, 30 status or result reads per minute, and 2 concurrent running jobs. Limit responses return HTTP 429 with a `Retry-After` header.
  - Cross-origin browser access is disabled by default. Direct calls from the browser would be blocked unless the provider allow-lists the origin, so any integration would likely need to run through the Express server.
  - URL inputs must point to publicly routable hosts.
  - YouTube cookie authentication is not available through the public API.
  - The result is documented to include chords, tempo, key, and structure. No separate mode field is documented, so mode support must be verified before use.
  - Accepted audio file formats and maximum upload size or duration are not stated. Oversized uploads return HTTP 413, and unrecognized audio returns HTTP 415.
  - Client IP addresses may be recorded for abuse prevention.
- **Not verified:** Terms of use, licensing, attribution requirements, and commercial-use rights have not been verified. The provider links to a Terms page at https://magic-chords.dev/terms, which has not been reviewed. Do not assume permission to use the service, its outputs, or YouTube inputs in SongKeyFinder.
- **Affiliation:** SongKeyFinder is not affiliated with or endorsed by Magic Chords.

## Status
Phases 0 (governance) and 1 (foundation) are complete. The repository contains a React + Vite frontend, an integrated Express server, and a frontend prototype whose results are clearly labeled mock data. The audio-analysis engine, the real analysis endpoint, and frontend/backend integration are not implemented. Phases 2 through 9 are not marked complete. See `docs/MASTER-ROADMAP.md` and `docs/ACCEPTANCE-CRITERIA.md`.
