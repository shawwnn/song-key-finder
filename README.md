# SongKeyFinder

SongKeyFinder is a React and Express web app that estimates the musical key and mode of a song from a public YouTube video link.

![SongKeyFinder live showcase](docs/ui-reference/portfolio/older-deprecated/song-key-finder-showcase.jpg)

The implemented journeys are:

```text
Analyze a song → review estimated key → sign in → save key, mode, title, artist, and optional YouTube link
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
- Lets signed-in users save, edit, and delete their own song-key records.
- Stores an optional artist field and optional YouTube URL; a URL is not required to remember a key.
- Provides Google sign-in through Supabase Auth.
- Protects saved records with Supabase Row Level Security so users can access only their own library rows.
- Shows success feedback for saved-song actions and keeps the detected tonic and mode visually prominent.
- Previews YouTube titles on saved links using the public oEmbed endpoint, with session-only browser caching and no audio fetch.
- Provides Smart Fill for title and channel name from a YouTube link, with an accessible replacement confirmation when existing text would be replaced.
- Uses a responsive navigation menu below 640px and a four-step homepage explanation of the saved-key journey.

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

## PWA status

The app now has an installable PWA baseline: manifest metadata, Dark Studio install icons, a production SPA fallback, a static-shell service worker, an offline fallback page, and an online/offline notice. Analysis, authentication, Supabase, and private API responses remain network-only. Browser-level installation and offline verification are still required before calling the PWA fully release-ready. The navbar `BrandMark` and `public/songkeyfinder-favicon.svg` remain the logo references. See [`docs/PWA-READINESS-AUDIT.md`](docs/PWA-READINESS-AUDIT.md) for the staged plan and remaining checks.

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

### `POST /api/analyze/:token/cancel`

Stops tracking an active SongKeyFinder analysis and releases its application-level active slot. This does not claim that the upstream provider job was cancelled.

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
- Supabase Auth and Postgres with Row Level Security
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

## Deployment

Render is the only established deployment path for this repository. The existing Render Web Service `song-key-finder-portfolio` tracks `main` and runs the integrated Express server.

- Live URL: <https://song-key-finder-portfolio.onrender.com>
- Health check: <https://song-key-finder-portfolio.onrender.com/api/ping>
- Pushed commits to `main` are deployed by Render's existing auto-deploy configuration.

Do not add or use Netlify or Vercel deployment configuration for this repository without a new product-owner hosting decision.

Environment configuration is documented in `.env.example`:

```env
ANALYSIS_PROVIDER=magic-chords
MAGIC_CHORDS_API_BASE=https://magic-chords.dev/api/v1
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
```

Only the Supabase URL and publishable key belong in the browser build. Database passwords, secret keys, and service-role keys must never be placed in frontend environment variables.

## Demo access

Select **Sign in** and authenticate with Google. The current demo uses Google OAuth test-user access, so an employer's Google account must be added as an approved test user before it can sign in. Never share a personal Google password or Supabase secret.

After signing in, open **Analyze** to process a song, then save the detected title, artist, key, mode, and optional YouTube link. Open **Saved Songs** to edit or delete records. Saved data is private to the signed-in account through Supabase RLS.

Set `ANALYSIS_PROVIDER=mock` only for local tests or development scenarios that should not call the external provider. Magic Chords is the default provider when the setting is omitted.

## Current verification

The implemented project currently verifies with:

- TypeScript check passing.
- 77 automated tests passing across 19 test files.
- Client and server production builds passing.
- `git diff --check` passing.
- A manual real-YouTube smoke test completing successfully through Magic Chords.

## Scope limitations

The current implementation does not include:

- File upload or local MP3/WAV analysis.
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
- `docs/PWA-READINESS-AUDIT.md` — PWA findings, logo reference, and staged implementation plan.

SongKeyFinder is not affiliated with or endorsed by Magic Chords.
