# Group D — UI polish commit story

Group D completes Phase 3 locally on `docs/song-identity-grilling`. The 31 implementation and verification commits below follow the [owner design decisions](./SONG-UNIQUENESS-GROUP-D-DESIGN.md). This checkpoint adds one local commit.

## How the work connected

The navigation contract and provider keep the weekly editor mounted while the owner visits a separate history screen. The route restores focus on return and preserves unsaved edits. A refreshed history URL remains readable when the database authorizes the setlist, with selection disabled until the editor is reopened.

The thumbnail components validate YouTube links, load landscape images lazily, and show a subtle fallback when no image is available. Search cards, history and saved setlist slots share the layout. Mobile images span the card width at 16:9, following the owner’s revised photo reference. Desktop images sit left of the details. Titles have greater visual emphasis.

Accessible names distinguish song and version actions. Tests cover link validation, image failure, responsive classes, history selection, focus return, draft preservation and refreshed history.

## Commit sequence

| Commit | Subphase | Purpose |
| --- | --- | --- |
| `83101e9` | D.1 | Define song history navigation context. |
| `b466fc1` | D.2 | Preserve drafts during history navigation. |
| `3c939ef` | D.3 | Keep weekly drafts mounted during history navigation. |
| `4e55e24` | D.4 | Add dedicated chronological history screen. |
| `a3181c6` | D.5 | Record wide mobile thumbnail revision. |
| `dda6f93` | D.6 | Add subtle thumbnail fallback. |
| `6cc36dd` | D.7 | Load linked landscape YouTube thumbnails. |
| `6d751c1` | D.8 | Navigate to previous versions screen. |
| `8d4cc36` | D.9 | Pass song title to history screen. |
| `6e68d49` | D.10 | Route weekly song history to its own screen. |
| `40b63ee` | D.11 | Arrange preview media responsively. |
| `bc761e5` | D.12 | Emphasize titles in inline song cards. |
| `d0022e2` | D.13 | Add memory router for history navigation. |
| `a16394a` | D.14 | Verify separate history screen preserves the draft. |
| `fc2f746` | D.15 | Clear history requests on browser back. |
| `1166fc0` | D.16 | Restore focus after history navigation. |
| `174a229` | D.17 | Verify focus returns to history control. |
| `9ca790a` | D.18 | Emphasize song titles in setlist and editor. |
| `c4ae6b8` | D.19 | Label video links and focus fallbacks. |
| `54ae416` | D.20 | Identify video links by song title. |
| `6bcff0a` | D.21 | Verify thumbnail dimensions links and fallback. |
| `19fab3f` | D.22 | Show responsive thumbnails in saved setlist slots. |
| `4f86368` | D.23 | Distinguish song and version actions for screen readers. |
| `ccc872d` | D.24 | Update accessible selection action queries. |
| `1f0e0e8` | D.25 | Retain authorized history context in the URL. |
| `5dfc367` | D.26 | Support read-only history after refresh. |
| `debf2b2` | D.27 | Restore read-only history on refresh. |
| `ed4c901` | D.28 | Verify refreshed history remains read-only. |
| `a977534` | D.29 | Keep thumbnail and label code within line limits. |
| `a6acb2f` | D.30 | Format history route and navigation contract. |
| `862b267` | D.31 | Verify history back preserves edited draft. |

## Verification and limits

- `pnpm typecheck`, `pnpm test` and `pnpm build` passed. Vitest reported 49 files and 146 tests.
- Prettier passed for the new and updated files except the existing weekly page, whose unrelated formatting was preserved. `git diff --check` passed.
- Each subphase stayed within 50 changed code lines. Final added code lines are within 120 characters.
- The build reported a client chunk larger than 500 kB. Mobile sizing was checked through component tests and CSS classes. A real mobile browser and YouTube app handoff remain unverified.
- No hosted changes, pushes or deployments were made. The separate admin duplicate bulletin and dedicated song-leader attribution remain later phases.
