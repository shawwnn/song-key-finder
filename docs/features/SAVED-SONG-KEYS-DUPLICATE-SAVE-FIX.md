# Saved-song duplicate-save protections

Date: 2026-12-01
Status: Implemented and applied to the connected `song-key-finder` Supabase project.

## Problem

After a signed-out user returned from Google OAuth, the restored save form showed a success message after the first save but kept the **Save to library** action available. A second click created a second `saved_songs` row because the original table allowed repeated inserts.

## Approved protections

1. **Post-save UI lock**

   `SaveAnalysisResult` now tracks a confirmed save. After success, the form disables its submit action and editable fields, changes the action label to **Saved to library**, and keeps **View Saved Songs** available. A submit guard also blocks repeated events that arrive before React has rendered the disabled state.

2. **Regression coverage**

   Tests cover both a normal signed-in save and the OAuth-restored save flow. They verify that a second click after success does not call the repository again.

3. **Database idempotency**

   Each save flow has a UUID idempotency key. The key is preserved in the short-lived OAuth handoff and passed to the repository. `createSavedSong` uses Supabase upsert against the unique `idempotency_key` index, so a retry of the same save flow returns the existing row. Intentional separate save flows receive different keys and may still have duplicate titles.

## Files

- `client/components/analysis/SaveAnalysisResult.tsx` — post-save state, submit guard, and idempotency-key usage.
- `client/lib/idempotency.ts` — UUID generation for save flows.
- `client/lib/pending-saved-song.ts` — preserves the key through OAuth and upgrades older handoffs when read.
- `client/lib/saved-songs-repository.ts` — idempotent upsert path.
- `supabase/migrations/202612010001_add_saved_song_idempotency.sql` — adds and backfills the unique database key.
- `client/components/analysis/SaveAnalysisResult.spec.tsx` — direct and OAuth-restored duplicate-submit coverage.
- `client/components/analysis/SaveAnalysisResult.integration.spec.tsx` — verifies the repository upsert conflict target.

## Development-only rollout note

The migration was applied through the connected Supabase SQL Editor and returned `Success. No rows returned.` A follow-up index query confirmed `saved_songs_idempotency_key_uidx` on `public.saved_songs(idempotency_key)`. Render service `song-key-finder-portfolio` is connected to `main` and auto-deployed commit `660d633`. The public site is live at https://song-key-finder-portfolio.onrender.com and its `/api/ping` endpoint returned `{"message":"ping"}` during the deployment smoke check.
