# G3d review — Save a completed analysis

Status: COMPLETE — ready for one local checkpoint commit; not pushed or deployed.

Date: 2026-11-23

## Plain-language outcome

G3d connects a real analysis result to the personal Saved Songs library without making sign-in mandatory or saving anything automatically:

1. Anyone can still analyze a YouTube link while signed out.
2. A completed result offers **Save key**.
3. A signed-in person enters a title and explicitly chooses **Save to library**.
4. A signed-out person is invited to Google sign-in.
5. After Google returns, the app restores a title-confirmation form—not a saved record.
6. The user may save or cancel; cancelling leaves no record.

Both paths were tested against the real analysis provider and hosted Supabase. Temporary test data was removed afterward. No G3d test record remains.

## Story from start to finish

| Point in the story | Decision and reason | Result |
| --- | --- | --- |
| Preserve anonymous analysis | Signing in is needed for a private library, not for key detection. | The Analyze page still accepts a YouTube link while signed out. |
| Save only a confirmed result | The homepage sample and incomplete/failed responses must never become library data. | **Save key** appears only within the existing real completed-result state. |
| Require a human title | An analysis response knows the key and source URL, but not a trustworthy song title. | The user must enter a title before **Save to library** can create a record. |
| Keep the detected estimate honest | Key detection has uncertainty; silently changing it would be confusing. | Key and mode remain visible as the detected estimate; the user may edit the saved record later. |
| Handle OAuth redirect safely | React page memory disappears during Google sign-in. | A 15-minute, session-only handoff stores only key, mode, URL, and expiry. |
| Do not confuse login with consent to save | A Google return proves identity, not intent to create data. | The return route opens the same title form and requires another explicit save choice. |
| Verify the live boundary | Unit tests cannot prove provider polling, OAuth return, or RLS-protected insert together. | Real signed-in and signed-out journeys passed, and test records were cleaned up. |

## What changed

| File | Purpose |
| --- | --- |
| `client/components/analysis/SaveAnalysisResult.tsx` | Result-specific Save key control, title-confirmation form, Google handoff start, explicit insert, success/error/cancel states. |
| `client/components/analysis/SaveAnalysisResult.spec.tsx` | Focused tests for title validation, signed-in save, signed-out handoff, unavailable configuration, and cancellation. |
| `client/pages/Analyze.tsx` | Connects completed results to saving; restores a valid pending handoff after sign-in; clears abandoned pending data. |
| `client/pages/Analyze.pending-save.spec.tsx` | Tests that Analyze restores a valid pending result after a signed-in return without creating a record. |
| `client/pages/Analyze.spec.tsx` | Uses the same auth/query provider structure as the real app. |
| G3d plan and feature plan | Records actual evidence separately from the approved baseline. |

## How the pieces connect

```mermaid
flowchart LR
  A[Real completed analysis] --> B[Save key]
  B --> C{Signed in?}
  C -->|Yes| D[Title confirmation form]
  C -->|No| E[15-minute session handoff]
  E --> F[Google OAuth]
  F --> G[Return to /analyze]
  G --> D
  D --> H[Explicit Save to library]
  H --> I[Typed repository]
  I --> J[Supabase RLS insert]
  J --> K[Saved Songs]
```

The handoff carries no title and performs no insert. It exists only to reconstruct the review form after identity is known.

## The ups: evidence that worked

- The existing analysis process, result display, confidence, alternatives, and uncertainty copy stayed intact.
- The completed real provider result showed **Save key** in the existing Dark Studio result card.
- Signed-in live journey passed:
  - a real analysis returned `G# Major`;
  - `G3d analysis save test` was saved only after title entry and explicit confirmation;
  - it appeared in Saved Songs with its YouTube reference.
- Signed-out live journey passed:
  - analysis completed while the header showed **Sign in**;
  - Save key reached Google account selection;
  - return to `/analyze` restored the `G# Major` title form;
  - no song record was created before the user chose to save.
- Cancelling the restored form removed the temporary handoff.
- The temporary live record was removed through the existing confirmation-gated delete control; Saved Songs returned to its empty state.
- Final automated checks passed:
  - `pnpm typecheck`
  - `pnpm test` — 15 test files, 56 tests passed
  - `pnpm build`
  - `git diff --check`

## The downs: what slowed us down, and what we learned

### Existing Analyze tests lacked the normal providers

The first test run after adding `useAuth` to Analyze failed because the old test rendered Analyze alone. In the real app, Analyze sits inside both the query and authentication providers.

Fix: the test harness now uses the same provider shape as `client/App.tsx`.

Lesson: when a page gains an application dependency, tests should model the real boundary instead of bypassing it. This revealed a test-fixture gap, not a product failure.

### The real provider takes time

The signed-out live result took roughly 35 seconds, and the signed-in check took roughly a minute. This is normal for the existing remote analysis flow; G3d did not add polling or waiting behavior.

Lesson: keep saving separate from analysis. The Save key control appears only after a confirmed result, so its own interaction is immediate and does not pretend that processing has finished early.

### OAuth callback URLs briefly carry session data in the fragment

During the normal Supabase browser callback, the browser briefly showed the OAuth response fragment before the application reduced it to `/analyze#`. No token was added to source code, documentation, or logs by the implementation.

Lesson: OAuth return URLs are part of the security boundary. Tests should inspect only the final app state and never copy callback credentials into project files.

### Build advisory remains

The production build passes but retains the existing client-bundle advisory above 500 kB. G3d did not introduce a separate application or backend. Treat performance work as G5 release preparation rather than broadening this focused slice.

## Decisions deliberately not made

- No new Express endpoint, Supabase table, migration, secret, or provider.
- No automatic save after analysis or after Google sign-in.
- No save control for homepage sample data.
- No extra stored fields such as confidence, provider token, raw audio, or analysis history.
- No title guessing from YouTube metadata.
- No push, merge, deployment, or production configuration change.

## Remaining work after G3d

| Next gate | Purpose | Requires approval? |
| --- | --- | --- |
| Commit G3d checkpoint | Save this reviewed local work using the phase prefix. | Yes |
| G4 | Broader human QA: mobile, keyboard, multiple users, no-URL manual save, error/recovery paths, and regression review. | Yes |
| G5 | Release preparation, performance review, final documentation, push/deploy decisions. | Separate approval for each external action |

## Related evidence

- [G3d plan and actual record](./SAVED-SONG-KEYS-G3D-PLAN.md)
- [Feature specification](./SAVED-SONG-KEYS-SPEC.md)
- [Implementation plan and revision log](./SAVED-SONG-KEYS-PLAN.md)
- [G3c CRUD review](./SAVED-SONG-KEYS-G3C-IMPLEMENTATION-REVIEW.md)
- [RLS live-test evidence](./SAVED-SONG-KEYS-RLS-EVIDENCE.md)
- [OAuth setup/runbook](./SAVED-SONG-KEYS-OAUTH-RUNBOOK.md)

This review records the completed G3d implementation and live verification. It does not claim that the broader G4 human QA, release preparation, pushing, or deployment have happened.
