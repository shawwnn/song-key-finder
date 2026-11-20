# SongKeyFinder

SongKeyFinder is a React and Express web app that estimates the musical key and mode of a song from a public YouTube video link.

The implemented journey is:

```text
Paste YouTube link → validate link → submit analysis → poll provider job → display estimated key
```

## What the app currently does

- Accepts one public YouTube video URL at a time.
- Supports YouTube watch, shortened, embedded, mobile, and Shorts URL formats accepted by the app validator.
- Sends the URL from the Express backend to Magic Chords for asynchronous analysis.
- Keeps Magic Chords calls server-side; the browser only calls SongKeyFinder API routes.
- Polls the analysis job while showing staged progress messages.
- Supports processing that can take up to approximately 120 seconds.
- Allows the user to keep waiting or stop the current client-side polling session.
- Displays the returned estimated musical key.
- Displays Major/Minor mode when the provider returns a usable mode.
- Displays confidence when the provider supplies it.
- Displays alternative key candidates when the provider supplies them.
- Shows understandable error titles, descriptions, and stable error codes.
- Communicates that key detection is an estimate and may be affected by modulation, speech, noise, or complex arrangements.
- Uses opaque SongKeyFinder analysis tokens instead of exposing Magic Chords job IDs to the browser.

## Processing experience

The interface uses adaptive polling and explanatory progress states rather than a static spinner:

- Early processing checks every 2 seconds.
- Processing checks slow to every 4 seconds after the first 20 seconds.
- Processing checks slow to every 8 seconds after 60 seconds.
- At 120 seconds, the app explains that processing is taking longer than expected without promising that a result will arrive.
- The user can keep waiting or stop the client-side polling.

Stopping the client does not claim that the upstream provider job was deleted. It only stops SongKeyFinder from continuing to poll that job in the current browser session.

## Error handling

The API and UI use stable error codes, including:

- `INVALID_SOURCE` — the submitted value is not a supported YouTube video URL.
- `UNSUPPORTED_SOURCE` — the provider could not access or understand the video.
- `RATE_LIMITED` — the provider has limited requests temporarily.
- `PROVIDER_ANALYSIS_FAILED` — the provider completed with no usable analysis.
- `INVALID_PROVIDER_RESULT` — the provider finished but did not return a usable musical key.
- `PROVIDER_UNAVAILABLE` — the provider or an upstream dependency is unavailable.
- `ANALYSIS_EXPIRED` — the temporary analysis token or provider job is no longer available.
- `ANALYSIS_TIMEOUT` — no usable result was available within the normal waiting period.

Errors are shown with a plain-language title and description so non-technical users can understand what happened.

## Provider integration

Magic Chords is the approved initial analysis provider.

- Provider API: <https://magic-chords.dev/api>
- Provider calls are made by `server/providers/magic-chords.ts`.
- URL submission uses the provider's asynchronous job endpoint.
- Job status is polled before the result endpoint is requested.
- Provider-specific response formats are mapped into SongKeyFinder's shared response format.
- Optional fields such as mode, confidence, and alternatives are displayed only when returned and usable.

The provider is external to SongKeyFinder. SongKeyFinder does not claim to own, guarantee, or independently validate the provider's analysis accuracy.

## API routes

### `GET /api/ping`

Returns the configured server ping message. This is a health-style starter route.

### `POST /api/analyze`

Accepts a JSON body containing a YouTube URL:

```json
{ "url": "https://www.youtube.com/watch?v=VIDEO_ID" }
```

Returns `202` with a SongKeyFinder analysis token when the provider job starts.

### `GET /api/analyze/:token`

Returns the current processing state or the completed mapped analysis. Provider job IDs are not returned to the browser.

## Technology and structure

- React 18
- TypeScript
- Vite
- React Router 6
- Tailwind CSS 4
- Radix UI components
- Lucide React icons
- Express 5
- Zod server-side validation
- Vitest tests

```text
client/       React SPA, pages, components, validation, processing UX
server/       Express server, API routes, provider adapters, token store
shared/       Shared request and response types
docs/         Product scope, decisions, acceptance criteria, and release gates
```

## Local setup

Use Node.js and the repository's preferred PNPM setup.

```bash
pnpm install
pnpm dev
```

The available scripts are:

```bash
pnpm dev          # Start the Vite development server
pnpm typecheck    # Run TypeScript validation
pnpm test         # Run the Vitest suite
pnpm build        # Build the client and Express server
pnpm start        # Start the production server after building
```

Environment configuration is documented in `.env.example`:

```env
ANALYSIS_PROVIDER=magic-chords
MAGIC_CHORDS_API_BASE=https://magic-chords.dev/api/v1
```

Set `ANALYSIS_PROVIDER=mock` only for local tests or development scenarios that should not call the external provider. Magic Chords is the default provider when the setting is omitted.

## Current verification

The implemented project currently verifies with:

- TypeScript check passing.
- 23 automated tests passing.
- Client and server production builds passing.
- `git diff --check` passing.
- A manual real-YouTube smoke test completing successfully through Magic Chords.

## Scope limitations

The current implementation does not include:

- File upload or local MP3/WAV analysis.
- User accounts, login, or authentication.
- Saved songs or a song library.
- Chord display or chord detection as a user-facing feature.
- BPM display or BPM detection as a user-facing feature.
- Transposition tools.
- Native mobile applications.
- Independent accuracy benchmarking or calibrated confidence measurement.
- Guaranteed results for every video.
- Guaranteed provider availability or processing time.
- Provider-job cancellation or deletion after the user stops polling.

Mode, confidence, and alternative candidates are optional provider fields. Their absence is valid and must not be treated as a failure by the product.

## Not yet release-ready

The core YouTube-link analysis journey is implemented, but public production release still requires:

- Restricting production CORS origins.
- Adding or documenting stronger per-instance rate and concurrency safeguards.
- Reviewing tracked environment configuration and starter/demo routes.
- Completing accessibility, keyboard, contrast, and responsive testing.
- Verifying deployment host timeouts, environment variables, health checks, and costs.
- Confirming final provider terms, attribution, retention, and production-use requirements.
- Completing production smoke testing and receiving release approval.

## Governance and product documentation

See these documents for the approved scope and release gates:

- `AGENTS.md` — repository and product constraints.
- `docs/PRODUCT-SCOPE.md` — MVP scope and exclusions.
- `docs/DECISION-LOG.md` — architecture and provider decisions.
- `docs/ACCEPTANCE-CRITERIA.md` — phase acceptance status.
- `docs/MVP-RELEASE-CHECKLIST.md` — release requirements.
- `docs/IMPLEMENTATION-INSPECTION-REPORT.md` — current implementation assessment.

SongKeyFinder is not affiliated with or endorsed by Magic Chords.
