# G3d plan — Save a completed analysis

Status: COMPLETE — automated coverage and both signed-in and signed-out live journeys are verified. G4 broader human QA remains pending.

Date: 2026-11-23

## Goal

Let a person explicitly save a **real completed analysis result** to their private Saved Songs library.

This is an addition to the existing Analyze result screen. It does not change how analysis works, does not save automatically, and does not make sign-in required to analyze a song.

## The simple user story

> I analyzed a YouTube song and received an estimated key. I want to give it a title and save that key to my own library.

The record will contain the existing, approved fields only:

- Song title — entered by the user; required.
- Detected key and mode — copied from the completed analysis result.
- YouTube URL — copied from the analyzed URL; optional in the database, but present for this journey.

No confidence score, raw audio, analysis token, provider job ID, history, or extra label is stored.

## Recommended interaction

### Signed-in user

1. Complete a real analysis on `/analyze`.
2. See the existing key, mode, confidence, alternatives, and limitations unchanged.
3. Choose **Save key**.
4. See a small form in the result card:
   - title input;
   - detected key and mode displayed for review;
   - analyzed YouTube URL retained as the record reference;
   - **Save to library** and **Cancel**.
5. Enter a title and explicitly save.
6. Receive truthful success or error feedback. On success, offer **View Saved Songs** and retain the result screen until the user chooses where to go.

The detected key/mode are displayed rather than silently altered. A person can edit the resulting record later in Saved Songs if they need to correct it.

### Signed-out user

1. Complete a real analysis exactly as today.
2. Choose **Save key**.
3. See a short explanation: **Sign in with Google to save this result to your library.**
4. The app stores only the key, mode, analyzed URL, and a 15-minute expiry in `sessionStorage`.
5. The user chooses **Sign in with Google**.
6. Google → Supabase → app returns to `/analyze`.
7. Once a signed-in session is confirmed, the app reads the pending result and opens the same title-confirmation form.
8. The user enters a title and explicitly saves.

Signing in is an invitation to continue; it never writes a song record by itself.

### Recovery and edge cases

| Situation                                   | Honest behavior                                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Google sign-in cancelled or fails           | The analysis result remains available while still on the page; show an action error. No record is created. |
| Return after 15 minutes                     | Explain that the pending save expired; provide a link to Saved Songs to add it manually.                   |
| Session storage unavailable or malformed    | Explain that the result could not be carried across sign-in; offer manual add.                             |
| User cancels the post-sign-in form          | Clear the pending item; no record is created.                                                              |
| Save request fails                          | Keep the entered title and result visible; show retry feedback.                                            |
| User starts a new analysis or resets result | Clear any pending save for that abandoned result.                                                          |
| Result lacks usable key/mode                | Do not show Save key. This is defensive; the current completed-result condition already requires a key.    |
| Auth is not configured                      | Do not offer a broken sign-in path; explain that saving is unavailable in this environment.                |

## Existing code fit

| Existing piece                                       | G3d use                                                                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `client/pages/Analyze.tsx`                           | Owns the completed result, current URL, reset flow, and new result-save state.                                    |
| `client/auth/AuthProvider.tsx`                       | Supplies `signedIn`, `signedOut`, `loading`, and `unconfigured`; starts Google OAuth with a supplied return path. |
| `client/lib/pending-saved-song.ts`                   | Already validates, writes, reads, expires, and clears the limited sign-in handoff data.                           |
| `client/lib/saved-songs-repository.ts`               | Existing typed `createSavedSong` function performs the RLS-protected insert.                                      |
| `client/lib/saved-song.ts`                           | Existing shared validation rules for title/key/mode/URL.                                                          |
| `client/components/saved-songs/AddSavedSongForm.tsx` | UI and validation reference only; G3d should not duplicate database rules.                                        |

No Express route, new database table, new provider, or secret is required. The duplicate-save protection adds one versioned migration to the existing table.

## Proposed file-level tasks

1. **Add a focused analysis-save component**
   - Likely file: `client/components/analysis/SaveAnalysisResult.tsx`.
   - Receives already-known key, mode, source URL, auth state, and user ID.
   - Owns title entry, explicit confirmation, pending/error/success feedback, and calls `createSavedSong` only after validation.
   - Keeps the detected result visually within the existing Dark Studio card.

2. **Connect the component to the completed Analyze state**
   - File: `client/pages/Analyze.tsx`.
   - Show it only for a real completed result with usable key/mode.
   - Use `signInWithGoogle('/analyze')` for the signed-out action.
   - Store/read/clear the pending handoff at the right points.
   - Do not alter submission, polling, error, confidence, alternatives, or reset behavior except to clear an abandoned pending save.

3. **Add focused tests**
   - Likely files: `client/components/analysis/SaveAnalysisResult.spec.tsx`, `client/pages/Analyze.spec.tsx`.
   - Cover signed-in explicit save, validation, error/retry, signed-out handoff creation, configured/unconfigured states, pending restore, expiry/cancel recovery, and preserved existing analysis behavior.

4. **Update implementation evidence after code and QA**
   - Files: `docs/features/SAVED-SONG-KEYS-PLAN.md` and the G3d review/evidence document created during the slice.
   - Record only tests and browser behavior actually observed.

## Acceptance criteria

- A completed real analysis with valid key/mode exposes a Save key action.
- Signed-in save requires a title and one explicit confirmation before creating a record.
- The saved key, mode, and analyzed URL match the completed result.
- Signed-out save asks for Google sign-in and stores only a short-lived pending handoff.
- Returning from sign-in restores a review form, not an automatic insert.
- Missing/expired/invalid handoff has a clear manual-entry recovery path.
- Create failures preserve the entered title for retry.
- Existing anonymous Analyze flow, processing, error states, confidence, alternatives, and reset behavior still work.
- `pnpm typecheck`, `pnpm test`, `pnpm build`, and `git diff --check` pass.
- Browser QA verifies one signed-in save and one signed-out sign-in-return path before G3d is marked complete.

## Risks and controls

| Risk                                               | Control                                                                                                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A sign-in redirect loses React memory              | Use the existing bounded `sessionStorage` helper, not in-memory component state.                                                                         |
| An OAuth return is mistaken for permission to save | Require title entry and Save to library after return.                                                                                                    |
| A stale analysis is saved later                    | Expire the handoff after 15 minutes and clear it on cancel/reset.                                                                                        |
| A user thinks detected key is guaranteed           | Keep the existing uncertainty/alternatives copy visible; call it an estimate.                                                                            |
| Duplicate records from repeated clicks or retries  | Lock the result form after success, guard duplicate submit events, carry one idempotency key through OAuth, and use a unique database index with upsert. |
| Scope grows into a second form system              | Reuse existing validation and repository boundaries; keep only title editing in this result-specific flow.                                               |

## Explicit non-goals

- Do not save the homepage sample result.
- Do not change the audio provider or add remote-input behavior.
- Do not add a sign-up page, account deletion, extra fields, search, sharing, or a second backend.
- Do not push, merge, deploy, or change cloud configuration during this planning step.

## Approval checkpoint

The feature scope was previously approved under D-013 through D-016. Approval to implement this plan authorizes only G3d work on the existing `codex/saved-song-keys` branch. The separate local commit, push, and deployment gates remain unchanged.

## Actual implementation record

2026-11-23:

- Added `client/components/analysis/SaveAnalysisResult.tsx` and connected it to the existing completed-result state in `client/pages/Analyze.tsx`.
- Added focused component and pending-return tests; updated the existing Analyze test harness to render its normal query/auth providers.
- Automated checks passed: `pnpm typecheck`, `pnpm test` (15 files, 56 tests), `pnpm build`, and `git diff --check`.
- Live signed-in verification passed against the existing real analysis provider and hosted Supabase: a completed YouTube analysis returned `G# Major`; entering `G3d analysis save test` and choosing **Save to library** created a record visible in Saved Songs with its YouTube reference.
- Live signed-out verification passed: a completed analysis while signed out offered **Save key**; Google account selection returned to `/analyze` and restored the title-confirmation form with `G# Major`, without creating a record automatically. Cancelling cleared the handoff.
- The temporary `G3d analysis save test` record was removed through the confirmation-gated delete flow after explicit approval. The library returned to the empty state; no G3d test record remains.
