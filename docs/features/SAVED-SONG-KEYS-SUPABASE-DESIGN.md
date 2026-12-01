# Saved Song Keys — Supabase design for review

Date: 2026-11-21
Status: DESIGN APPROVED; hosted project, initial migration, Google provider, local OAuth return URLs, and live RLS behavior verification complete. See `SAVED-SONG-KEYS-OAUTH-RUNBOOK.md` for configuration navigation and `SAVED-SONG-KEYS-RLS-EVIDENCE.md` for authorization evidence.

## The small design

Use Supabase Auth for one `Sign in with Google` action and Supabase Postgres for one `saved_songs` table. The React app accesses only the signed-in user's rows with the public/publishable project key and their session. Row Level Security (RLS) is the actual ownership check. Express keeps the existing analysis endpoints and Magic Chords calls; no new Express endpoint is needed for this personal-record workflow.

Alternative: proxy saved-song CRUD through Express, verify the user's Supabase JWT, and access Postgres server-side. That creates more routes and secret handling. It may be appropriate later if privileged server rules become necessary. The proposed client/RLS route is smaller and keeps the existing analysis architecture intact. Both require the same ownership tests.

## User flow and sign-in return

1. Anyone can analyze a YouTube URL. A completed result with key and mode shows `Sign in to save this key` when signed out, or `Save key` when signed in.
2. Before starting Google sign-in from a result, keep only the pending key, mode, optional YouTube URL, and a 15-minute expiry in tab storage (`sessionStorage`). Do not keep an analysis token, provider ID, audio, title, or secret there. Validate every value after return; tab storage is a UX handoff, not trusted data.
3. Configure a dedicated app callback URL in Supabase's allowed redirect list. After a successful Google sign-in, return to a review form, read the pending values if still valid, request a title, and require an explicit `Save` click. No database insert happens merely from signing in.
4. If the pending values are absent, stale, or invalid, explain that the result could not be carried over and offer manual Add Song. Clear pending values after a confirmed save or explicit cancel. Test successful return, cancel, reload, expired state, and sign-in error before claiming the flow works.
5. Google sign-in can create the underlying auth account on first use; there is no separate registration form. The UI shows sign-out and session-aware navigation. Anonymous analysis continues if Supabase is unavailable.

Supabase documents the `redirectTo` URL and the project's redirect allowlist for social sign-in: https://supabase.com/docs/guides/auth/redirect-urls . Google provider configuration must be performed in the owner's Google/Supabase accounts during implementation, with local and approved deployment callback URLs verified against the current docs: https://supabase.com/docs/guides/auth/social-sign-in/auth-google .

## One table

| Column                                                | Purpose                    |
| ----------------------------------------------------- | -------------------------- |
| `id` UUID primary key                                 | Record identifier          |
| `user_id` UUID, non-null, references `auth.users(id)` | Owner                      |
| `song_title` text, non-null                           | User-supplied title        |
| `key_tonic` text, non-null                            | Musical tonic              |
| `mode` text, non-null                                 | Major or Minor             |
| `source_url` text, nullable                           | Optional YouTube reference |
| `idempotency_key` UUID, non-null, unique               | One save-flow retry key    |
| `created_at` timestamp                                | Stable ordering            |

There are no profile, source-kind, edit-history, confidence, audio, provider-job, or update-history columns. The idempotency key is not a user-facing identity and does not prevent intentional separate saves with different keys. No automatic expiry; records remain while the account exists. Account deletion is not a feature. The initial migration limits trimmed titles to 200 characters, URLs to 2048 characters, and modes to Major/Minor. Verify the practical tonic spelling list against the UI/provider before applying the migration. An optional URL is normalized to null when blank and is a reference, not a new analysis input.

Index `user_id` plus `created_at` for the personal list. The public schema grants only required table operations to `authenticated`, and none to `anon`. Enable RLS in the same migration that creates the table; do not expose a policy-free interval. Avoid a service-role key for ordinary saved-song CRUD.

## Ownership rules

Create four explicit RLS policies:

- SELECT: signed-in user sees rows where `user_id = auth.uid()`.
- INSERT: `WITH CHECK` requires the inserted `user_id = auth.uid()`.
- UPDATE: `USING` requires ownership of the existing row; `WITH CHECK` requires ownership of the resulting row.
- DELETE: `USING` requires ownership of the existing row.

The UI may fill `user_id` from the session, but RLS must reject a forged different ID. A signed-out browser has no table access. A list query filters by owner for efficiency, while RLS remains the final boundary. Supabase's RLS guide documents the four-policy pattern, role grants, owner checks, and policy tests: https://supabase.com/docs/guides/database/postgres/row-level-security .

## Edge-case contract

| Case                                                      | Required outcome                                                                                                                                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Google sign-in succeeds                                   | Return to review; never save automatically                                                                                                                                           |
| Google sign-in canceled/fails                             | Keep anonymous result page usable; show retry/manual-entry path                                                                                                                      |
| Pending result missing, invalid, or older than 15 minutes | Discard it and open manual entry with a clear explanation                                                                                                                            |
| Pending mode missing                                      | Do not invent Major/Minor; use manual entry                                                                                                                                          |
| Session expires while editing/saving                      | Preserve form values in memory, request sign-in, and do not claim success                                                                                                            |
| User changes Google account                               | Clear prior user's saved-song query cache; save only after the current user reviews                                                                                                  |
| Supabase is unconfigured or unavailable                   | Anonymous Analyze still works; saved-song controls show an actionable unavailable state                                                                                              |
| Blank optional URL                                        | Store null                                                                                                                                                                           |
| Invalid/non-HTTPS/non-YouTube URL                         | Reject before saving; database also limits the stored value to an HTTPS YouTube host                                                                                                 |
| Whitespace-only or overlong title                         | Reject; store only trimmed valid titles                                                                                                                                              |
| Double click or request in progress                       | Disable repeat submission; one confirmed action should produce one request                                                                                                           |
| Network outcome is uncertain                              | Retry the same save flow with its stable idempotency key; the database returns the existing row instead of creating a second one. Separate intentional saves still receive new keys. |
| Edit/delete another user's guessed ID                     | RLS denies it; UI state remains unchanged and reports failure                                                                                                                        |
| Sign out on a private page                                | Clear user-scoped query state and show the signed-out prompt without leaking the prior list                                                                                          |
| Migration/app rollback                                    | Roll back app behavior without automatically dropping stored rows                                                                                                                    |

## Implementation slices and evidence

1. Configuration: add the browser Supabase client dependency and placeholders in `.env.example`; use ignored `.env.local` for local browser-safe project values. Do not place new secrets in tracked `.env`. Only the public project URL/key belongs in the Vite bundle. Google OAuth client secret stays in provider configuration, never source or frontend code.
2. Auth: implement Google sign-in, callback/session restoration, and sign-out. Test that Analyze works signed out and after sign-out.
3. Database: add a versioned migration and database policy tests in `supabase/`. Test both own-row success and cross-user/anonymous denials for read, insert, update, and delete, including attempts to change `user_id`; also verify title/mode/URL constraints. Run against a local/test Supabase database; a UI hiding a row is not proof of RLS.
4. UI: implement manual Add, personal list, edit/delete, and save-from-analysis review. Test missing URL, validation, failures, duplicate submission prevention, OAuth return, and no automatic save.
5. Verification: run available `pnpm typecheck`, `pnpm test`, and `pnpm build`; inspect the browser on mobile and desktop; perform two-account manual QA with the product owner. Record actual results in the feature plan. Seek separate commit, push, and deployment approval.

Supabase documents local development and migration workflows here: https://supabase.com/docs/guides/local-development and https://supabase.com/docs/guides/local-development/database-migrations . Confirm the chosen CLI version and commands during implementation rather than assuming they are installed now.

## Design gate

The product owner approved this one-table/client-RLS architecture. The hosted project uses only its URL and publishable key in ignored local configuration; no Supabase secret key is required for browser CRUD. The initial migration was applied on 2026-11-22, and a live catalog query verified RLS plus all four policy definitions. A dedicated Google OAuth client and the Supabase Google provider are configured; the product owner handled the confidential client secret directly. Local Site URL and route allowlist entries target `http://localhost:8080`; production URLs are not configured. Anonymous and two-user live RLS behavior is verified in `SAVED-SONG-KEYS-RLS-EVIDENCE.md`. Saved-song UI, manual QA, commits, pushes, production hosting, and release retain their separate gates.
