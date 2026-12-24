# SongKeyFinder — AGENTS.md

A production-ready full-stack web application for analyzing user-provided audio and estimating its musical key and mode. The application uses the existing React and TypeScript frontend with the integrated Express server. The Express server is the application's server/API foundation; create API endpoints only when strictly necessary, such as for server-side validation, secure file handling, private keys, or other operations that must remain on the server.

The product is developed in phases. Build and validate the user experience first with clearly identified mock data, then develop and validate the audio-analysis engine, integrate real analysis through the established application architecture, and complete testing, security, deployment, and release.

## Tech Stack

- **Package Manager**: Prefer PNPM.
- **Frontend**: React 18 + React Router 6 (SPA) + TypeScript + Vite + TailwindCSS 4.
- **Backend**: Existing Express server integrated with the Vite development server. Use this Express server for necessary application API endpoints.
- **Testing**: Vitest.
- **Validation**: Zod, following the existing project conventions.
- **UI**: Radix UI + TailwindCSS 4 + Lucide React icons.
- **Audio Analysis**: A suitable audio-analysis implementation for estimating musical key and mode. Do not introduce FastAPI or a separate backend framework. Decide the engine's implementation and integration approach during the audio-engine phase, based on measured requirements and deployment compatibility.

Do not replace the established stack, add another application framework, or introduce a separate backend service without explicit product-owner approval.

## Project Structure

```text
client/                   # React SPA frontend
├── pages/                # Route components (Index.tsx = home)
├── components/ui/        # Pre-built UI component library
├── App.tsx               # App entry point and SPA routing setup
└── global.css            # TailwindCSS 4 theming and global styles

server/                   # Integrated Express server / API backend
├── index.ts              # Main server setup (Express config + routes)
└── routes/               # API handlers, only when needed

shared/                   # Types used by both client and server
└── api.ts                # Shared API interfaces and types
```

Follow the actual repository if it contains additional configuration, utility, test, or generated files. Inspect before editing.

Do not create `apps/web`, `apps/api`, a separate FastAPI application, or a disconnected second application. Keep the existing `client/`, `server/`, and `shared/` structure.

## Key Features

### Product Identity

SongKeyFinder analyzes user-provided audio and reports:

- Estimated musical key.
- Estimated mode (major or minor).
- Confidence and uncertainty information.
- Alternative key candidates when useful.

The application must communicate uncertainty and known analysis limitations honestly. Do not claim guaranteed results or advertise accuracy that has not been measured.

### Product Strategy and Development Phases

The approved development strategy is **product-first**:

1. Establish product governance and the repository foundation.
2. Build and validate the frontend experience using clearly marked mock data.
3. Build and validate the audio-analysis engine.
4. Integrate the real engine through the existing application architecture and necessary Express API behavior.
5. Test, secure, deploy, and release the MVP.

Frontend-first does not mean backend behavior or integration requirements are ignored. The frontend, Express server, and audio engine must follow the same approved product scope and documented API contract.

Work phase by phase. Do not skip acceptance criteria or move to the next phase without the required verification and product-owner approval.

### MVP Scope

**Included:**

- Responsive Dark Studio web interface.
- Landing, analyze, processing, result, error, and not-found experiences/routes as appropriate.
- YouTube link processing as the initial supported input, subject to a compliant and authorized audio-access method.
- Musical key and mode estimation.
- Confidence/uncertainty communication.
- Alternative key candidates when useful.
- Server-side validation, safe temporary-file handling, cleanup, rate limiting, logging, tests, and deployment.
- YouTube URL input is the approved MVP input. Processing must use a compliant, authorized audio-access method; do not implement unauthorized downloading, extraction, or circumvention.

**Excluded from MVP:**

- User registration and login.
- Supabase authentication or database.
- Saved-song library, including rename, delete, search, or filter.
- Chord detection.
- BPM detection.
- Transposition.
- Native mobile applications.

Do not add excluded features unless the product owner explicitly approves a scope change.

### Roles and Responsibilities

- **Product owner**: Approves product scope, architecture decisions, trade-offs, and releases.
- **Builder.io**: Primary implementation environment for the frontend and API-facing application within the existing React/TypeScript/Express project. Follow the repository's established stack, structure, dependencies, and conventions.
- **Codex or other coding agents**: May assist with repository analysis, implementation support, debugging, integration, tests, and code review. They must work within the approved architecture and must not independently replace the established application stack.
- **ChatGPT**: Planning, decision support, specifications, prompt preparation, documentation, and review assistance.
- **Terminal and CI**: Execute the actual application, type checks, tests, builds, and other validation commands.

Tools and agents may recommend decisions. They do not silently approve material product or architectural changes.

### Mandatory Development Workflow

For each task:

1. Read this file and relevant project documentation.
2. Inspect the existing repository before editing.
3. Identify the task, assumptions, files likely to change, and acceptance criteria.
4. Implement only the approved scope.
5. Follow existing project patterns. Do not rewrite unrelated files or replace established patterns without justification.
6. Run relevant tests, type checks, linting, and/or build commands that are available.
7. Report changed files, commands run, results, limitations, and follow-up risks.
8. Never claim a test or check passed unless it was actually run and passed.

For Builder.io implementation tasks, inspect the existing pages, components, styles, routing, shared types, server setup, and installed dependencies first. Extend the existing project rather than recreating its foundation.

### Decision Gates

Obtain explicit product-owner approval before:

- Changing MVP scope or adding a new user-facing capability.
- Changing the primary framework, language, hosting approach, or repository structure.
- Replacing or removing the integrated Express server.
- Introducing another backend framework or separate backend service.
- Adding a database, authentication, paid service, or external data provider.
- Introducing a background-job system, queue, or persistent storage.
- Changing upload limits or retention behavior materially.
- Enabling YouTube or remote-URL audio ingestion.
- Deploying to production or changing production infrastructure.
- Adding a dependency with significant security, licensing, cost, or operational implications.

For material decisions, present the recommended choice, at least one viable alternative, benefits and drawbacks, security/cost/maintenance/deployment implications, and reversibility or migration cost. Wait for approval whenever a decision gate applies.

## SPA Routing System

The routing system is powered by React Router 6.

- `client/pages/Index.tsx` represents the home page.
- Routes are defined in `client/App.tsx` using `react-router-dom`.
- Route files are located in `client/pages/`.
- Add all custom routes above the catch-all `*` route.
- Reuse the existing route and layout patterns. Do not introduce a second routing system or another application entry point.

For example:

```typescript
import { BrowserRouter, Routes, Route } from "react-router-dom";

<Routes>
  <Route path="/" element={<Index />} />
  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
  <Route path="*" element={<NotFound />} />
</Routes>;
```

## Styling System

- **Primary**: TailwindCSS 4 utility classes.
- **Theme and design tokens**: Configure in `client/global.css` and the existing Tailwind configuration.
- **UI components**: Reuse the pre-built library in `client/components/ui/`.
- **Utility**: Use the existing `cn()` function, which combines `clsx` and `tailwind-merge`, for conditional classes.
- **Icons**: Use Lucide React icons, consistent with the existing project.
- **Design direction**: Maintain the SongKeyFinder Dark Studio visual direction across pages and states.

Example `cn()` usage:

```typescript
className={cn(
  "base-classes",
  { "conditional-class": condition },
  props.className // User overrides
)}
```

### Frontend Implementation Rules

- Prioritize the frontend stack and conventions already established in the repository.
- Use React 18, TypeScript, Vite, React Router 6, TailwindCSS 4, Radix UI, and Lucide React.
- Keep page components focused and extract reusable UI into appropriate component directories.
- Separate API communication and data-handling logic from presentation components.
- Use mock data only during prototype development. Clearly identify mock data in code and anywhere in the interface where it could be mistaken for real analysis.
- Never present mock results as actual audio analysis.
- Every visible interactive control must work or be clearly disabled/unavailable.
- Provide loading, empty, validation, success, low-confidence, and failure states.
- Handle upload and processing feedback honestly. Do not imply analysis is complete before the server returns a result.
- Keep accessibility, keyboard navigation, focus states, semantic structure, responsive behavior, and readable contrast in scope.
- Do not add authentication, account, or saved-library screens to the MVP.

## Express Server Integration

The existing Express server is integrated with the Vite development server. It is the application's server/API foundation.

- **Development**: Single port (the documented starter default is 8080) for both frontend and backend.
- **Hot reload**: Follow the existing client and server hot-reload configuration.
- **API endpoints**: Prefix application API endpoints with `/api/`.
- **Server foundation**: Use the existing Express setup. Do not create a separate FastAPI server or another backend framework.
- **Endpoint policy**: Only create an endpoint when strictly necessary for server-side behavior, such as private-key handling, secure file operations, privileged logic, or appropriate database operations if a database is later approved.
- **Validation**: Validate untrusted input on the server, even when frontend validation is also present.
- **Errors**: Return stable, documented API error codes. Do not expose stack traces or internal paths to users.

The presence of an Express server does not mean every feature needs a new endpoint. Prefer the simplest secure implementation that fits the existing architecture.

### Audio-Analysis Engine Rules

- Keep audio-analysis responsibilities modular and separate from HTTP route handlers.
- Do not place complex audio-analysis logic directly inside React components or Express route handlers.
- Evaluate suitable implementation approaches when the audio-engine phase begins.
- Do not introduce FastAPI or assume that the engine requires a separate HTTP API.
- Any additional runtime, service, language boundary, or integration mechanism must be justified against deployment compatibility, processing requirements, security, maintenance, and cost. Obtain product-owner approval before introducing a separate service or materially changing the architecture.
- Start with a simple request/response processing flow only if measured processing time and hosting limits support it.
- Do not add a queue or distributed worker until evidence requires it and the product owner approves.
- Evaluate key detection on a held-out dataset. Do not tune and evaluate on exactly the same samples.
- Define and empirically assess confidence scores. A raw score is not automatically a calibrated probability.
- Document known limitations, including relative-major/minor ambiguity and modulation, and communicate them in the user experience.

### Security and Legal Boundaries

- Do not implement unauthorized downloading or extraction of audio from YouTube or other platforms.
- Do not bypass access controls, DRM, rate limits, or platform restrictions.
- If remote URL fetching is later approved, design SSRF protections, strict host allowlists, redirect controls, timeouts, and response-size limits.
- Treat uploaded files as untrusted. Enforce size, duration, format/content, and decoding checks.
- Verify actual file content rather than relying only on file extensions or browser-provided MIME types.
- Use temporary storage and reliably clean up uploaded audio after processing, including failure paths, unless an approved retention policy says otherwise.
- Do not log audio contents, secrets, or unnecessary personal data.
- Keep secrets out of source control and frontend bundles. Use environment variables and maintain `.env.example` with placeholders only.
- Keep CORS origins restrictive in production.
- Use dependency versions that can be reproduced and updated deliberately.

### Example API Routes

The starter may include example routes such as:

- `GET /api/ping` — Simple ping API.
- `GET /api/demo` — Demo endpoint.

These are examples, not required SongKeyFinder product features. Do not add or retain demo endpoints as production functionality unless they serve an approved purpose.

### Shared Types

Import consistent types in both client and server when appropriate:

```typescript
import { DemoResponse } from "@shared/api";
```

Path aliases documented by the starter:

- `@shared/*` — Shared folder.
- `@/*` — Client folder.

Verify the aliases in the actual TypeScript and build configuration before relying on them. Keep API request and response interfaces consistent between client and server.

## Development Commands

Prefer PNPM and use the scripts defined in the current `package.json`:

```bash
pnpm dev        # Start dev server (client + server)
pnpm build      # Production build
pnpm start      # Start production server
pnpm typecheck  # TypeScript validation
pnpm test       # Run Vitest tests
```

Before running a command, inspect `package.json` and confirm that the script exists. Do not invent scripts or claim a command passed unless it was actually run.

## Adding Features

### Add New Colors to the Theme

Open `client/global.css` and `tailwind.config.ts` and add new Tailwind colors following the existing theme and design-token conventions. Keep colors consistent with the Dark Studio design system and verify contrast and accessible states.

### New API Route

Only create an API endpoint when server-side behavior is necessary.

1. **Optional**: Create or update a shared interface in `shared/api.ts` when both client and server need the type:

```typescript
export interface MyRouteResponse {
  message: string;
  // Add other response properties here
}
```

2. Create a route handler in `server/routes/my-route.ts`, following the existing Express conventions:

```typescript
import { RequestHandler } from "express";
import { MyRouteResponse } from "@shared/api";

export const handleMyRoute: RequestHandler = (req, res) => {
  const response: MyRouteResponse = {
    message: "Hello from my endpoint!",
  };
  res.json(response);
};
```

3. Register the route in `server/index.ts`, following the existing server setup and route-registration pattern:

```typescript
import { handleMyRoute } from "./routes/my-route";

// Register within the existing server setup:
app.get("/api/my-endpoint", handleMyRoute);
```

4. Use the endpoint from the frontend with the shared type:

```typescript
import { MyRouteResponse } from "@shared/api";

const response = await fetch("/api/my-endpoint");
if (!response.ok) {
  throw new Error("Request failed");
}
const data: MyRouteResponse = await response.json();
```

Add appropriate server-side validation, error handling, and tests. Do not create an endpoint merely to move ordinary frontend-only logic to the server.

### New Page Route

1. Create the page component in `client/pages/MyPage.tsx`.
2. Add the route in `client/App.tsx` using React Router 6.
3. Add the route above the catch-all `*` route.
4. Reuse the existing UI components, design tokens, and layout conventions.
5. Provide appropriate loading, empty, validation, and error states for the page's behavior.

Example:

```typescript
<Route path="/my-page" element={<MyPage />} />
```

## Production Deployment

- **Standard build**: Run `pnpm build` and verify the production output.
- **Production start**: Use `pnpm start` if that script is defined in the repository.
- **Deployment host**: Render service `song-key-finder-portfolio` (`main` branch), at `https://song-key-finder-portfolio.onrender.com`. This is the established deployment path for the integrated Express server. Do not open or configure Netlify or Vercel for this repository unless the product owner approves a hosting change.
- Do not assume a frontend-only deployment configuration can host all server or audio-processing behavior.
- Verify runtime compatibility, upload-size limits, request timeouts, temporary-storage behavior, environment variables, and processing constraints before selecting or changing production infrastructure.
- Obtain explicit product-owner approval before production deployment or infrastructure changes.

## Architecture Notes

- Preserve the existing React SPA and integrated Express server.
- Use the existing `client/`, `server/`, and `shared/` project structure.
- Use TypeScript throughout the client, server, and shared application interfaces, following the current repository.
- Use the Express server as the API foundation; create endpoints only when necessary.
- Do not introduce FastAPI, `apps/web`, `apps/api`, or a separate backend service by default.
- Keep the future audio-analysis engine modular and integrate it through an approved, tested approach.
- Use the single-port Vite + Express development setup and existing hot-reload configuration.
- Reuse the existing UI component library and design system.
- Maintain type-safe API communication through shared interfaces where appropriate.
- Prefer small, reviewable changes and preserve established patterns.
- Keep `main` stable. Use short-lived feature branches for meaningful changes when practical.
- Review diffs before merging and commit only tested, relevant changes.
- Never force-push, delete branches, or overwrite user work without explicit approval.
- A task is complete only when its acceptance criteria are met, relevant checks are run or disclosed, unrelated changes are avoided, and necessary documentation is updated.
- A phase is complete only when its phase-specific acceptance criteria in the project documentation are verified and the product owner approves moving forward.

### Test Data and Credentials

- Do not create a dummy Supabase Auth login or store a test password for saved-song admin testing.
- Use deterministic fixture data and mocked UUIDs in repository tests, such as the fixtures in
  `client/components/saved-songs/AdminSavedSongsList.spec.tsx`.
- If hosted test data is needed, use an existing approved account or seed rows through an approved admin path;
  never commit passwords, tokens, or other credentials to the repository, PRD, or test fixtures.

## Bulletin change records

For meaningful user-facing features, improvements, and removals, add or update a record in
`bulletin/changes/` using the format in its README. Keep one record for related commits during
development. After deployment, use a new record for a later update. Skip internal maintenance.
