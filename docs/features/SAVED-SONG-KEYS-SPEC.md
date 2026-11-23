# Personal Saved Song Keys — proposed feature specification

Status: FEATURE AND SUPABASE ARCHITECTURE APPROVED under D-013–D-016; foundation implementation started.
Date: 2026-11-21

## Purpose and boundary

Help each user remember a song's musical key. An authenticated user may create, view, edit, and delete their own song records. A record requires a song title, tonic, and major/minor mode. A YouTube URL is optional. Users may add a record manually without analyzing a URL, or explicitly save a completed analysis result. Analysis remains available without signing in, and no result is saved automatically.

This is a narrow approved exception (D-013) to the original MVP baseline. D-002 and `docs/PRODUCT-SCOPE.md` still document the original exclusion; they are retained for traceability until the release scope is formally revised. The approval covers the personal record capability, not a general library, playlists, sharing, uploads, search/filtering, or new analysis inputs. The existing YouTube-only Analyze flow stays intact.

## Current-system assessment (code-derived, not a browser audit)

- `client/App.tsx` routes `/`, `/analyze`, and the not-found page through `AppShell`. There are no account or saved-song routes.
- `client/pages/Analyze.tsx` already validates a YouTube URL, submits to `/api/analyze`, polls, and renders processing, error, and completed key states. The completed state includes `KeyResult` and actions to analyze again or return home. Its URL is component state; it is not a saved record.
- `client/pages/Index.tsx` contains an explicitly labeled sample result. Saving must be offered only from a real completed analysis, not that sample.
- `server/index.ts` owns the Express API and Magic Chords adapter. `shared/api.ts` describes analysis results; mode and confidence are not guaranteed for every provider result.
- `package.json` declares pnpm and Vitest. The approved foundation now includes `@supabase/supabase-js`, `client/lib/supabase.ts`, environment placeholders, and the initial migration. No Supabase project is configured and the migration has not run against a database.
- `docs/ACCEPTANCE-CRITERIA.md` records live analysis and open release work. `docs/IMPLEMENTATION-INSPECTION-REPORT.md` reports earlier checks; none were rerun for this planning task.
- `.env` is tracked per the architecture notes. New local values belong in ignored `.env.local`. The browser publishable key is intentionally public and is different from a server secret.

## User journeys

1. Manual: sign in → Saved Songs → Add Song → enter title, tonic, and mode → optionally enter a YouTube URL → save → see the new record.
2. From analysis while signed in: complete an analysis → choose Save key → enter/confirm a title → review tonic and mode and optional URL → confirm Save → see the new record. The user can leave without saving.
3. Management: view only own records → edit title/key/mode/optional URL or delete a record → receive clear success/failure feedback.
4. Authentication: an unauthenticated user may analyze. On a completed result, invite them to sign in with Google to save that result. Saving remains restricted to signed-in users and requires an explicit confirmation after sign-in; signing in never saves automatically. The design must preserve only the pending song/key/mode/optional URL through the sign-in return, verify that it restores correctly, and show a manual-entry recovery path if it does not. There is no separate sign-up form. First sign-in may create the account record.

## Functional acceptance criteria and proposed details

- A title with meaningful non-whitespace text, valid tonic, and Major or Minor mode are required. The UI and database agree on length and value limits before coding.
- A missing URL is valid. The current proposal accepts a supported HTTPS YouTube video URL when one is supplied; it is a reference only and never triggers analysis during manual entry. The exact accepted URL formats remain a design choice.
- Saving a completed analysis uses the returned tonic and mode only when both are available. If mode is missing or unusable, explain the limitation and allow manual entry; do not invent a mode.
- Do not add origin or edit-history fields and labels. The UI must still avoid claiming that a manually entered or edited key was verified by analysis.
- The proposal allows duplicate titles and asks for deletion confirmation. These interaction details can be revised in the UX review.
- Records persist across refresh and sessions. Authenticated users can access only their own records. Anonymous users cannot access them.
- Each new control has keyboard, focus, label, pending, validation, success, error, empty, and recovery behavior appropriate to its state. Saving cannot double-submit.
- The existing anonymous Analyze submission, polling, result, and error behaviors remain functional. No raw audio or provider job ID is stored in saved songs.

## Approved data and security design

One `saved_songs` table: `id` UUID primary key, `user_id` UUID referencing `auth.users`, trimmed `song_title`, constrained `key_tonic`, constrained `mode`, nullable HTTPS YouTube `source_url`, and `created_at`. No origin/provenance, edit-history, confidence, profile, audio, provider job ID, or analysis access token is persisted. Saved songs remain while the account exists, with no automatic expiry. An account-deletion feature is outside this scope (D-015/D-016).

Supabase Auth identifies users. Row Level Security is enabled on the table, with SELECT, INSERT, UPDATE, and DELETE policies scoped to `auth.uid() = user_id`; INSERT and UPDATE require `WITH CHECK` as appropriate. Client requests must not gain ownership of another user's row. Test actual database policies with two distinct authenticated users and an anonymous client, including forged `user_id` and update attempts. Application-level route guards are for usability, not the security boundary.

Recommended integration: React uses a Supabase client with a publishable key for user-authenticated saved-song CRUD under RLS. Express retains all Magic Chords calls and server-only credentials. An alternative is to put saved-song CRUD behind Express, verify the user's JWT there, and make database calls server-side; this adds route and auth-verification work and is appropriate if privileged validation or a later business rule requires it. Both approaches require database RLS tests. Supabase Auth/DB adds an external data provider and ongoing account, backup, privacy, security, and operational responsibilities. A single table and client RLS path is readily reversible through an export and removal of the new routes, but user data must be handled deliberately.

## Scope audit: approved versus still proposed

Approved by D-013–D-015: signed-in personal records; title, key, mode, optional YouTube URL; manual add without a URL; optional explicit save from completed analysis; own list, edit, and delete; anonymous analysis remains usable; Google sign-in without a separate sign-up form; minimal record data; no account-deletion feature; saved songs persist while the account exists.

Still to implement or verify: exact UI copy/layout, field validation, duplicate-submission behavior, deletion confirmation, OAuth return, live RLS tests, real Supabase/Google configuration, and deployment configuration.

## Open design decisions before implementation

- Specify and test how an anonymous completed result survives Google sign-in before claiming the `Sign in to save` flow works. Do not save automatically. If the pending result cannot be restored, explain that clearly and offer manual entry.
- Account deletion is excluded. Saved songs have no automatic expiry while the account exists (D-015). Any future account-deletion workflow receives its own data-handling decision.
- Verify the implemented title/URL limits and practical tonic spelling list against the forms and provider output before applying the migration to a real project.
- Choose and verify a Supabase project/environment, migration workflow, backups, and costs. Never put service-role credentials in client code or tracked `.env`.

## Risks and regressions to assess

RLS mistakes can expose another user's records; only real policy tests can verify isolation. Google sign-in may interrupt the result page, so pending-result restoration needs a tested design and a truthful fallback. Supabase outages must not break anonymous analysis. Optional provider mode can make direct save unavailable. Existing tracked environment configuration is unsuitable for new secrets. The Analyze page and homepage have some older prototype wording, which should be audited as a separate UI copy finding rather than silently broadening this feature.

## Approval gate

The scope and architecture gates are passed under D-013–D-016. Foundation work may proceed on the feature branch. Real account configuration, manual QA, commit, push, and production deployment retain their phase gates.
