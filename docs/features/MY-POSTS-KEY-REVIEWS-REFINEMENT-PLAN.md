# Songs, My Posts and Key Reviews refinement

## Goal

Preserve three distinct experiences while reducing obsolete code and ensuring owners and reviewers
can find and act on the right recordings. Keep the existing React, Supabase and Express architecture.
The local implementation and the separately approved production rollout are recorded below.

## Phase 0 — Baseline and regression coverage

- Record the active routes and distinguish the personal review queue from the retired review page.
- Add tests for the active route, queue contract, permission checks, actions, history, errors and paging.
- Cover Songs and My Posts visibility and add isolated PostgreSQL checks for review classification,
  independent reviewers, matched ownership, reopening, pagination and revocation.
- Run the full local checks and the disposable PostgreSQL suite. Record any unavailable checks.

Exit when the new tests pass and database checks have been run in an isolated environment. Review the
baseline with the product owner before starting behavior changes.

## Phase 1 — Data correctness

Decide whether Songs should show one row per explicitly matched recording or one per post.
Recommend one row per recording in Songs, while My Posts retains each owned post. Group only
explicit matches. Keep links to individual posts available and agree on the representative title.

- Introduce owner-filtered, paginated reads for My Posts and paginated confirmed reads for Songs.
  Apply search and sorting across the complete matching set. Preserve deep links to older posts.
- Keep source URL and video identity consistent on edits. Preserve the existing guard on linked
  recordings and provide a clear recovery message for blocked changes.
- Separate post loading from optional usage-date loading. Discard stale requests after sign-out or
  account changes. Handle missing verification without claiming a post is confirmed.
- Correct date-used ordering and add visible delete failure handling with a retry path.

Tests cover more than the configured Supabase row limit, owner isolation, page boundaries, ties,
search, deep links, stale responses, usage failure, both sort directions, linked/unlinked edits,
duplicate detection and failed deletion. Verify database constraints and permissions in PostgreSQL.
Prefer existing queries and RPCs. Any required schema change needs a reviewed migration.

## Phase 2 — Review behavior and interface

- Keep confirmation actions in Key Reviews and correction suggestions in Songs and My Posts.
- Agree whether reviewers should be able to withdraw their confirmation and mark key changes from
  Key Reviews. Existing RPCs support these actions, but the active review screen does not expose them.
- Show the displayed key, suggested keys and personal review status distinctly. Use explicit
  Major and Minor controls if approved. Keep the current Dark Studio design and keyboard focus.
- Make Reviewed show the reviewer's recorded decision and date when available. Agree on wording
  for acknowledgments and corrections before changing the contract.

Tests cover confirmation, correction, acknowledgment, reopen on suggestion or key change, own and
matched-own exclusions, permission denial, stale drafts, failed actions, keyboard navigation and
mobile layout. Verify that admin approval alone never publishes a song in Songs.

## Phase 3 — Remove duplication

- Remove the retired KeyReviews page and its unused repository only after checking imports and
  transferring useful test cases to the active route.
- Share key comparison and action selection where both flows have the same rules. Keep owner,
  reviewer and admin permissions explicit at their respective boundaries.
- Consolidate duplicate glossary definitions. Preserve the distinction between catalog songs,
  recordings, posts and personal saved songs.

Run typecheck, tests and build after each removal. Compare behavior before and after, including
accessibility and error states. Avoid broad changes to unrelated setlist and analysis features.

## Phase 4 — Cross-view verification

- Trace a post from publication through My Posts, Key Reviews and Songs using two reviewers
  and an ordinary member. Include corrections, acknowledgments, matched posts and deletion.
- Check that each view reflects the displayed key and its own permissions after refresh and
  after another reviewer acts. Confirm deep links resolve even for older posts.
- Exercise empty results, duplicate matches, concurrent actions and interrupted requests.

Exit when automated integration checks and a non-production walkthrough agree on visibility,
review state and ownership. Record any discrepancies and return to the responsible phase.

## Phase 5 — Security and data integrity review

- Recheck row policies and RPC authorization with anonymous, ordinary member, reviewer,
  revoked reviewer and admin identities in disposable PostgreSQL.
- Attempt cross-owner edits, self-review through matched posts, malformed inputs and direct
  writes to private review records. Verify source identity and audit history remain consistent.
- Check reviewer revocation and regrant, concurrent writes, and migration replay from the
  supported starting state. Keep hosted systems untouched.

Exit when unauthorized actions are rejected and legitimate actions still work. Record the
database version, commands and results. Stop progression if an authorization check fails.

## Phase 6 — Accessibility and performance review

- Inspect desktop and mobile layouts for long titles, many confirmations, empty states and
  errors. Check keyboard focus, dialog dismissal, accessible names and reduced motion.
- Measure requests and rendering with a large catalog and personal queue. Check paging,
  search responsiveness and refresh behavior under slow or failed requests.
- Compare results with the baseline and investigate regressions before release.

Exit with recorded viewport and keyboard checks, request counts and timing observations.
Document any checks that require an unavailable environment.

## Phase 7 — Release verification

- Run the complete Vitest suite, TypeScript, production build, security scan and diff checks.
- Run the disposable PostgreSQL suite with the new personal review checks. Verify two reviewers and
  an ordinary member using approved test accounts in a non-production environment.
- Inspect desktop and mobile layouts, keyboard focus, loading, empty and error states.
- Record results and remaining risks. Add a bulletin record only for meaningful user-facing changes.
  Obtain product-owner approval before hosted migrations or deployment.

## Decision boundaries

The recommendation is to retain the three views and share small pieces of logic. A single combined
view would reduce navigation but would mix owner management with reviewer permissions. Keeping
separate views is reversible and avoids a new service, paid dependency or architecture change.

## Implementation and verification

The local implementation keeps Songs grouped by explicitly matched recording and My Posts
separated by post. The song view RPC applies ownership, confirmation, search and sorting before
pagination. A direct post lookup preserves older links. Source IDs are derived in the database.
The migration repairs stale IDs and aborts on conflicting unique keys for operator review.

The UI retains the Dark Studio palette and Space Grotesk/Inter typography. The existing tokens
include background #0B0C0F, surface #111318, primary #808EFA, text #EFF1F5,
success #56D298 and warning #F8BA4F. The layout remains left aligned with shared song rows.
The visual pass favors explicit key and mode labels and compact actions over extra cards.

Local fixture previews were inspected at desktop and 390px widths, including the review dialog.
Isolated PGlite replay and SQL checks cover the review and song-view flows. An isolated native
PostgreSQL 18.6 instance also passed the SQL suite and concurrent save, merge and confirmation
checks. The existing scripts were run with their connection helpers adapted to a private Unix
socket. Docker itself was unavailable, so its container wrapper remains unverified here.

Keep the existing review interface focused on confirmation, correction and acknowledgment.
Withdrawal and key-change controls remain unexposed. Restoring them would require an explicit
scope decision and a review of how withdrawing a confirmation affects personal history.
Authenticated hosted walkthroughs and production performance measurements remain pending.
The approved migration and application deployment are recorded under production rollout.

The isolated verification replayed 218 migrations and passed 49 song audit SQL checks, the
community checks, personal review checks and song-view checks. A separate upgrade check
verified a linked post with a stale video ID. A local PGlite sample of 1,003 posts took
9–18 ms for an owner search and title-sorted page over five runs. These timings do not
represent hosted PostgreSQL or network latency.

### Production rollout

The product owner approved the hosted migration and deployment. The production preflight
found two posts, zero stale video IDs and zero invalid source URLs. Migration
`202701020012_song_view_paging.sql` was applied to the SongKeyFinder Supabase project before
the application push. The migration history records `202701020012`. Read-only checks
confirmed the RPC and video synchronization trigger exist, authenticated users can execute
the RPC, and anonymous users cannot.

Commit `7ed0a24` was pushed to `origin/main`. Render reported that commit live on both the
`song-key-finder-portfolio` web service and the `song-key-finder-ui` static site, each through
auto-deploy. The portfolio `/api/ping` endpoint returned `{"message":"ping"}`.

The authenticated production UI walkthrough and hosted performance measurements remain open.
The Docker wrapper was unavailable locally; the equivalent SQL and concurrency checks ran
against isolated native PostgreSQL 18.6 with adapted connection helpers.
