# Saved Song Keys — smart UI enhancement plan

Status: Phases 1 and 2 committed; Phase 3 implemented locally and ready for manual review and phase-prefixed commit.

Reference: ignored prototype under `docs/ui-reference/song-key-finder_feat-smart-ui/`.

## Current comparison in one sentence

The reference keeps the same Dark Studio identity but makes Saved Songs denser and more useful: prominent key styling, song metadata, toasts, YouTube metadata helpers, and a compact mobile navigation.

## Important scope decision

The reference introduces an **Artist** field. Our approved schema currently stores only title, tonic, mode, optional YouTube URL, owner, and timestamp.

Recommended options:

- **Option A — defer Artist**: implement Phases 1, 2, 5, and 6 first; keep Phase 3 title-only Smart fill or defer it. Smallest and safest.
- **Option B — approve Artist**: add nullable `artist` to Supabase, update RLS-backed repository/types/forms, and test migration/backward compatibility. This is a real data-model scope change.

No Artist column should be added until explicitly approved.

## Minimal implementation order

### Phase 1 — feedback and key display

- Add Sonner success toasts for add, edit, and delete, naming the song.
- Reuse the existing `KeyResult` visual language in each row: large tonic and purple `Maj`/`Min` label.
- Preserve the full `Major`/`Minor` wording in forms and analysis.
- Keep delete success only after the repository request succeeds.

Likely files: `SavedSongs.tsx`, `AddSavedSongForm.tsx`, `SavedSongsList.tsx`, `SaveAnalysisResult.tsx`.

### Phase 2 — YouTube title preview

- Add a browser-side oEmbed helper using the validated stored YouTube URL.
- Use React Query session caching with `staleTime: Infinity`, keyed by video ID.
- Show title on hover and keyboard focus through the existing Radix Tooltip.
- Show `Loading title…` and `Title unavailable`; never fetch audio.

Risk: verify the public oEmbed response is available from the browser with the required CORS behavior. If not, stop and choose a server-side proxy only with approval; do not silently add an endpoint.

Likely files: new `client/lib/youtube-title.ts`, new tooltip component, `SavedSongsList.tsx`, tests.

### Phase 3 — form upgrades

- Move the optional YouTube URL to the top of Add and Edit forms.
- Add Smart fill with a minimum one-second spinner.
- Fill title from oEmbed title.
- Artist fill is blocked pending the Artist schema decision; YouTube author name is not guaranteed to be the performing artist.
- If title or artist already contains text, show a confirmation dialog before replacement; “Keep my text” leaves values unchanged.
- Default a blank mode to Major only if product owner approves that behavior; this changes the current required-mode interaction.

Likely files: extract a shared saved-song form, `AddSavedSongForm.tsx`, `SavedSongsList.tsx`, dialog/toast tests.

### Phase 4 — row layout and labels

- Row layout: key at left beside title/artist; YouTube/Edit/Delete grouped right.
- Use `Maj` and `Min` only in rows.
- Let long titles wrap while keeping the key block `shrink-0`.
- Keep current accessible action names, confirmation wording, and no-URL behavior.

Likely files: `SavedSongsList.tsx`, row tests, focused responsive review.

### Phase 5 — navbar

- Under 640px, replace inline links with a hamburger.
- Animate bars to X; close on link tap, auth action, and Escape.
- Add icons to Analyze and Saved Songs; use `whitespace-nowrap`.
- Active links become purple as an explicit reference behavior, even though it was not in the original request.
- Preserve the existing auth loading/error states.

Likely files: `AppShell.tsx`, new/ existing mobile-menu tests.

### Phase 6 — homepage

- Add a fourth “Save the key” card.
- Change heading to “Four steps from link to saved key”.
- Keep the homepage result visibly sample data and do not add a Save action there.

Likely files: `Index.tsx`, homepage tests.

## CSS and design-system conclusion

No broad CSS rewrite is needed. The reference and current app already share the same Inter/Space Grotesk fonts, HSL tokens, near-black surfaces, violet primary, borders, focus rings, and Tailwind conventions.

Reuse existing tokens and components. Only add local layout utilities for row structure, mobile menu state, toast placement, and tooltip content. Avoid copying the reference UI library or its prototype auth/data code.

## Verification gates

Each phase should have focused tests and a phase-prefixed commit. Required checks remain:

- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `git diff --check`
- browser verification for hover/focus, toasts, mobile menu, keyboard Escape, and responsive row layout

Before Phase 3, approve the Artist decision. Before Phase 2 implementation, verify oEmbed CORS. Before any migration, approve the schema change.

## Not included

No audio fetching, YouTube downloading, metadata claims that imply performing-artist identity, account deletion, sharing, search, playlists, or production deployment.

## Phase 3 actual result

### Save regression correction — specification and plan

- Reproduced: Analyze form normalizes omitted Artist to `null`; the real repository revalidates that value and throws a Zod error before inserting. Prior claims of a missing hosted column were unverified. Earlier component tests mocked the repository and missed this boundary.
- Fix: accept nullable Artist while retaining trimming and the 200-character limit. Keep validation in both form and repository.
- Diagnostics: preserve safe database codes and show actionable validation, permissions/session, schema, network, and unknown-error messages without dumping raw database messages, tokens, row values, or stack traces.
- Tasks: update schema; retain database codes in repository; share feedback across Analyze/Add/Edit; add a real-repository Analyze integration test with mocked Supabase transport; run typecheck, full tests, build, and diff check.
- Acceptance: missing/blank/null Artist survives repeated parsing and reaches insert; populated Artist remains validated; failed requests never show a success toast; visible feedback identifies the failure category and safe error code. Existing RLS and migrations remain unchanged.
- Hosted writes are not proven by mocked transport tests; report that verification boundary explicitly. Phase 6 remains pending.

### Save regression correction — implementation evidence

- Before the fix, both new regression tests failed: repeated parsing raised `Invalid input: expected string, received null` at `artist`; the Analyze form displayed the exact reported generic failure. No hosted request was needed to reproduce it.
- Changed Artist input to accept `null`, omitted, blank, and trimmed text; invalid types and values over 200 characters remain rejected. This also repairs Add/Edit saves without Artist, which use the same double-validation path.
- Repository errors now retain safe database codes. Analyze/Add/Edit feedback uses controlled messages with field/category or database codes; raw database messages, row contents, unexpected exception messages, and stack traces are not rendered or logged.
- Added Analyze tests through the real repository with mocked Supabase transport covering successful null-Artist insert, schema errors, permission errors, constraint errors, network exceptions, preserved input for retry, and absence of success toasts on failure. Earlier repository-mocked component tests alone could not detect this bug.
- Verification: `pnpm typecheck` passed; `pnpm test` passed (18 files, 72 tests); `pnpm build` passed with the existing bundle-size/npm-config advisories. Hosted Supabase writes have not been verified in this correction; no schema or RLS changes were needed for the reproduced failure.

- Added nullable `artist` support through migration `202611230001_add_artist_to_saved_songs.sql`, validation, types, Supabase CRUD, forms, and saved-row display.
- Added Smart Fill to Add and Edit forms using YouTube oEmbed title and channel name, with a minimum one-second loading state.
- Replaced browser confirmation alerts with the accessible reference-style dialog: “Keep my text” or “Replace with Smart fill”.
- Blank Add mode defaults to Major.
- Automated verification passed: `pnpm typecheck`, `pnpm test` (16 files, 58 tests), and `git diff --check`.
- Live Supabase verification depends on the migration being applied in the hosted project; existing rows remain compatible because `artist` is nullable.

## Phase 1 actual result

- Added named Sonner success toasts for manual add, analysis-result add, edit, and delete.
- Updated saved rows to use the analysis key treatment: prominent tonic, purple mode abbreviation (`Maj`/`Min`), wrapping title, and grouped YouTube/Edit/Delete actions.
- Preserved full `Major`/`Minor` labels in forms and analysis results.
- Added Vitest configuration excluding `docs/ui-reference/**` so the ignored reference project is not treated as application tests.
- Verification passed: `pnpm typecheck`, `pnpm test` (15 files, 56 tests), `pnpm build`, and `git diff --check`.
- Existing production build advisory remains: client bundle is above Vite’s 500 kB guidance threshold.
- Manual checklist: `SAVED-SONG-KEYS-PHASE1-QA-CHECKLIST.md`.
