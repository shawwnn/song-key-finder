# Saved Song Keys — final implementation record

Status: IMPLEMENTED AND COMMITTED on `codex/saved-song-keys`.

This document is the concise, authoritative record for the saved-song feature. Earlier specifications, governance records, UI reviews, and phase checklists remain supporting history.

## Product outcome

Signed-in users can remember a song's title, optional Artist, musical tonic, mode, and optional YouTube URL in their private Saved Songs library. Users can also save a completed Analyze result. A YouTube URL is optional because the core purpose is remembering the key.

The workflow supports add, edit, delete, success feedback, key and mode display, YouTube title preview, Smart Fill, responsive navigation, and homepage guidance.

## Implemented behavior

- Add, edit, and delete show named success toasts only after successful requests.
- Saved rows display a prominent purple tonic with `Maj` or `Min`; forms and analysis results keep `Major` and `Minor`.
- Long titles and Artist values wrap without shrinking the key block.
- YouTube links show a browser-side oEmbed title on hover and keyboard focus. Results are cached for the session; no audio is fetched.
- Add and Edit forms place the optional YouTube URL first.
- Smart Fill uses the YouTube title and channel name. The UI calls the second value Artist/channel because a channel is not guaranteed to be the performing artist.
- Smart Fill shows a minimum one-second loading state and uses an accessible replacement dialog with `Keep my text` and `Replace with Smart fill`.
- A new Add form defaults Mode to Major.
- The navbar uses the reference-style animated hamburger below 640px, closes on navigation, auth action, or Escape, and uses icons with purple active links.
- The homepage explains four steps from link to saved key.

## Data and security design

Supabase stores one `public.saved_songs` table. Each row contains the authenticated owner, title, nullable Artist, tonic, mode, nullable HTTPS YouTube URL, and creation time. Artist is nullable so existing records and Analyze results without channel metadata remain valid.

RLS remains the ownership boundary. Authenticated users can select, insert, update, and delete only rows where `user_id = auth.uid()`. The browser uses the publishable Supabase key and the signed-in session. No database password or secret key is included in the client.

The Artist migration is [202611230001_add_artist_to_saved_songs.sql](/Users/shawn/dev/song-key-finder/supabase/migrations/202611230001_add_artist_to_saved_songs.sql). It is idempotent and can be rerun safely in the correct SongKeyFinder Supabase project.

## Important correction recorded

The Analyze save failure was reproduced at the application boundary. Empty Artist data was normalized to `null`, then rejected when the repository validated the already-normalized object a second time. Supabase was not reached. The schema now accepts omitted, blank, and null Artist values while retaining trimming and the 200-character limit.

The repository now keeps safe database error codes, and the UI presents controlled failure categories without exposing raw database messages, row values, tokens, or stack traces. A regression test covers the full Analyze form-to-repository path with a mocked Supabase transport.

## Verification evidence

The final correction was verified with:

- `pnpm typecheck` — passed.
- `pnpm test` — 18 files and 72 tests passed.
- `pnpm build` — client and server builds passed.
- `git diff --check` — passed.

The production build still reports the existing Vite bundle-size advisory. It does not fail the build.

Automated tests prove the client validation and repository behavior. A live save still depends on the hosted project being active, the Artist migration being applied to the project referenced by `.env.local`, and the authenticated RLS session being valid.

## Commit history

| Phase | Commit | Result |
| --- | --- | --- |
| Phase 1 | `bcf71db` | Saved-song feedback and key styling |
| Phase 2 | `3cfb875` | YouTube title preview and session caching |
| Phase 3 | `83efa41` | Artist field and Smart Fill |
| Phase 3 correction | `2210bca` | Rerunnable Artist migration |
| Phase 5 | `6ac155b` | Responsive navigation and centered Saved Songs layout |
| Phase 3 correction | `d9a822d` | Nullable Artist save fix and actionable diagnostics |
| Phase 6 | `3bbcbcf` | Homepage four-step saved-key journey |

Phase 4 row-layout work was included in the Phase 1 implementation commit.

## Governance and next step

The original approved plan remains the baseline. This document records actual implementation results and verified repository evidence. The older planning documents should be treated as historical supporting records rather than parallel active plans.

The only remaining product verification is a live authenticated Analyze → Save check against the active SongKeyFinder Supabase project. After that, the feature can be considered ready for the next approved product feature or release planning.
