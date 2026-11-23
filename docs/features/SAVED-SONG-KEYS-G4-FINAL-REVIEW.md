# Saved Song Keys — G4 final review

Status: TECHNICAL QA COMPLETE; release and owner-device approval remain separate gates.

Date: 2026-11-23

## Current product outcome

SongKeyFinder now supports a narrow, personal song-key memory workflow:

- Anyone can analyze a supported YouTube link without signing in.
- A signed-in user can save a real completed analysis with a title.
- A signed-out user can sign in with Google, return to a review form, and explicitly choose whether to save.
- A user can manually save a key even without a YouTube URL.
- Saved records are private to the signed-in user through Supabase RLS.
- A user can list, edit, and delete their own records.

No automatic save, extra account fields, account deletion flow, sharing, search, playlists, or additional analysis features were added.

## Verification summary

| Area | Evidence | Status |
| --- | --- | --- |
| Type safety | `pnpm typecheck` | Passed |
| Automated behavior | `pnpm test` — 15 files, 56 tests | Passed |
| Production build | `pnpm build` | Passed; existing client bundle advisory remains |
| Formatting/diff safety | `git diff --check` | Passed |
| Supabase ownership | Anonymous and two-user RLS evidence | Passed |
| Google OAuth | Live sign-in, return, refresh, and sign-out | Passed |
| Manual saved-song CRUD | Live add, list, edit, delete, empty state | Passed |
| Analysis save | Live signed-in save and signed-out return without auto-save | Passed |
| Mobile/keyboard | Responsive source review and semantic-control audit | Technically reviewed; owner device feel still recommended |

## G4 result

G4-01 through G4-16 have evidence recorded in the [G4 checklist](./SAVED-SONG-KEYS-G4-QA-CHECKLIST.md). The technical QA result is **PASSED**.

The remaining distinction is important: technical verification confirms behavior in the available browser, tests, and source. Product-owner review confirms that the interface feels right on the owner’s own device. That review is not silently claimed as completed.

## Important known limitations

- Analysis results are estimates and may be wrong for key changes, unusual arrangements, speech, or noise.
- Google OAuth is currently configured for development/testing users, not public production use.
- Localhost OAuth uses HTTP intentionally; a production origin must use approved HTTPS configuration.
- The current build reports a client bundle larger than Vite’s advisory threshold; it is not a functional failure.
- Production hosting, CORS restrictions, provider terms, quotas, timeouts, monitoring, and rollback have not been approved or verified.

## Repository and release state

- Work is on the feature branch `codex/saved-song-keys`.
- G3c and G3d are committed with phase-prefixed commits.
- G4 checklist documentation is committed; its latest live-result updates are currently uncommitted by instruction.
- Nothing has been pushed, merged, or deployed.
- A production release must not be implied by this document.

## Recommended next gate

G5 release preparation should begin only after the owner decides whether the current feature is acceptable for a release candidate. G5 should review production environment variables, OAuth production setup, CORS, hosting compatibility, provider/legal constraints, rollback, and the final push/deploy approvals.

## Source documents

- [Feature specification](./SAVED-SONG-KEYS-SPEC.md)
- [Implementation plan and roadmap](./SAVED-SONG-KEYS-PLAN.md)
- [G3c implementation review](./SAVED-SONG-KEYS-G3C-IMPLEMENTATION-REVIEW.md)
- [G3d implementation review](./SAVED-SONG-KEYS-G3D-IMPLEMENTATION-REVIEW.md)
- [G4 QA checklist](./SAVED-SONG-KEYS-G4-QA-CHECKLIST.md)
- [RLS evidence](./SAVED-SONG-KEYS-RLS-EVIDENCE.md)
