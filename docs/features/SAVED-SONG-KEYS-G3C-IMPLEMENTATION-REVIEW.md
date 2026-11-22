# G3c review — Saved Song CRUD

Status: COMPLETE — ready for one local checkpoint commit; not pushed or deployed.

Date: 2026-11-23

## Plain-language outcome

G3c turned the approved idea into a working personal song-key notebook:

1. A signed-in person can open **Saved Songs**.
2. They can add a title, key, and mode, with an optional YouTube link.
3. They see only their own saved records.
4. They can edit a record.
5. They must pass a clear confirmation step before permanently deleting one.

The live test used the second approved Google test user. It created one temporary song, confirmed it remained after a refresh, edited its title, and deleted it with product-owner consent. The library then showed the empty state. No test record remains.

## Story from start to finish

| Point in the story | Decision and reason | Result |
| --- | --- | --- |
| Start with a narrow scope | The feature is a private memory aid, not a social library or music catalog. | One record contains only title, tonic, mode, optional YouTube URL, timestamps, and owner. |
| Protect ownership first | The browser UI is not a security boundary. A user could otherwise try to change requests manually. | Supabase RLS was verified against anonymous, User A, and User B cases before UI CRUD was built. |
| Keep sign-in simple | The user chose Google OAuth with no separate sign-up screen. | Supabase owns the session; the app uses it to decide whether Saved Songs is available. |
| Add the route before data controls | Navigation and truthful signed-out/loading states are easier to verify independently. | `/saved-songs` was added without changing Analyze. |
| Build manual saving first | A person sometimes knows a key without a YouTube URL; that is the core approved use case. | The form requires title/key/mode and accepts no URL. |
| Show the personal list | A save is only useful if it visibly returns to the owner after refresh. | List loading, empty, error/retry, and post-save refresh states were added. |
| Add management controls last | Edit and delete carry more risk than adding one test record. | Editing is inline and validated; deletion uses a warning dialog. |
| Verify against the real service | Unit tests prove code paths, not OAuth/RLS/network behavior. | A live create → refresh → edit → delete journey completed against Supabase. |

## What changed

The slice was delivered in small checkpoints rather than one large change:

| Commit | Increment |
| --- | --- |
| `9b420fd` | Saved Songs route and navigation |
| `5b1ec41` | Signed-out, loading, signed-in, and unconfigured access states |
| `77b6131` | Validated manual Add Song form |
| `fb82f43` | Personal list with loading, empty, error, retry, and post-save refresh |
| `b612e2d` | Live manual-create and refresh evidence |
| Pending checkpoint | Inline edit, confirmation-gated deletion, focused tests, and updated evidence |

The pending checkpoint changes only these files:

- `client/components/saved-songs/SavedSongsList.tsx`
- `client/components/saved-songs/SavedSongsList.spec.tsx`
- `docs/features/SAVED-SONG-KEYS-PLAN.md`
- this review document

## How the pieces connect

```mermaid
flowchart LR
  U[Signed-in user] --> P[/saved-songs page/]
  P --> L[SavedSongsList]
  P --> A[AddSavedSongForm]
  A --> R[Typed repository]
  L --> R
  R --> S[Supabase client]
  S --> O[Google OAuth session]
  S --> DB[(saved_songs table)]
  DB --> RLS[Owner-only RLS policies]
  RLS --> DB
```

The important boundary is the last one: the app asks for a record, but RLS decides whether the current signed-in user can read or change it. The UI is therefore helpful and clear, while the database remains the enforcement point.

## The ups: evidence that worked

- Validation is shared between create and edit, so a title cannot be blank and key/mode cannot be invented.
- A YouTube URL is optional; it is stored only as a reference and does not trigger analysis.
- The personal list automatically refreshes after a successful add, edit, or delete.
- Edit preserves the current data in the form and shows a failure message without silently discarding it.
- Delete has a deliberate confirmation dialog explaining that it cannot be undone.
- Browser-accessible button names identify which song will be edited or deleted.
- RLS evidence shows anonymous access and cross-user access are rejected.
- Automated checks passed after the final change:
  - `pnpm typecheck`
  - `pnpm test` — 13 test files, 51 tests passed
  - `pnpm build`
  - `git diff --check`

## The downs: what slowed us down, and what we learned

### Interrupted local file change

While replacing the list component, an interrupted patch deleted the local component file. This did **not** affect Supabase data, Git history, or the deployed app: the change was uncommitted and was immediately detected with `git status`. The component was restored and then rebuilt with the intended edit/delete behavior.

Lesson: after any interrupted edit, inspect Git status before assuming the workspace is intact. The feature branch and small commits make this recoverable.

### Three test failures during the first verification run

The app did not fail. The tests found an accessibility-query ambiguity: the song title appeared both as visible text and inside hidden assistive text added to the Edit/Delete buttons. A generic test searching for the title found more than one match.

Fix: each action now has an explicit accessible name such as `Edit Saved Songs UI updated` or `Delete Saved Songs UI updated`; the title-display test deliberately accepts the one visible record. The focused test file and then the full test suite passed.

Lesson: accessible labels are product behavior, not decorative test helpers. Clear names improve keyboard and screen-reader use and make tests more precise.

### Build advisory

The production build passes, but Vite reports that the client bundle exceeds its 500 kB advisory threshold. This was not introduced as a G3c failure and does not block this slice. It is a later performance/release-preparation item, not a reason to change this small feature now.

## Decisions deliberately not made

- No extra record fields, labels, provenance, or edit history.
- No account deletion or retention workflow; records stay while the account exists.
- No new Express endpoint; browser-to-Supabase CRUD is scoped by the approved RLS policies.
- No Analyze-page “save result” button yet. That is G3d.
- No push, merge, deployment, or production configuration change.

## Remaining work after G3c

| Next gate | Purpose | Requires approval? |
| --- | --- | --- |
| Commit G3c checkpoint | Save this reviewed local work under the phase prefix. | Yes |
| G3d | Add explicit save-from-real-analysis flow; signed-out users are encouraged to sign in but nothing saves automatically. | Yes, to enter the next phase |
| G4 | Broader manual QA: mobile, keyboard, two users, no-URL entry, analysis save. | Yes, human QA approval |
| G5 | Release hardening, final review, push/deploy decisions. | Separate approval for each external action |

## Related evidence

- [Feature specification](./SAVED-SONG-KEYS-SPEC.md)
- [Implementation plan and revision log](./SAVED-SONG-KEYS-PLAN.md)
- [Supabase design](./SAVED-SONG-KEYS-SUPABASE-DESIGN.md)
- [RLS live-test evidence](./SAVED-SONG-KEYS-RLS-EVIDENCE.md)
- [OAuth setup/runbook](./SAVED-SONG-KEYS-OAUTH-RUNBOOK.md)

This review records actual G3c behavior and evidence. It does not claim that the later analysis-save flow, full human QA, release preparation, pushing, or deployment have happened.
