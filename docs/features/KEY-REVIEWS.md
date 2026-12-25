# Key Reviews

## Existing production foundation

The production reference contains the song_posts read model, private community reviewer registry,
reviewer-context RPC, confirmation RPCs and the shared SongRowLayout used by Songs. The community
release record reports that migrations through 202701010031 were applied to production Supabase.
This feature reuses that foundation and adds no tables or permission registry. A migration
updates the existing summary function to report review freshness.

## Experience

The /key-reviews page checks the signed-in user's existing reviewer context before reading posts.
A non-reviewer sees an access-required message and does not load the review list. A reviewer gets
their personal Needs review list, All and Reviewed filters, title/artist search, oldest-first
cursor pagination, sticky controls and an accessible Load more fallback. The page uses the shared
SongRowLayout and existing community confirmation RPCs. Reviewers' own posts are read-only here.

## Known contract limits

- Existing post rows require a detected key. Analyses with no detected key cannot appear until the
  existing post contract supports them. This page does not change that contract.
- The additive migration 202701020001 updates the existing private summary function to return
  needsReview based on the reviewer's confirmation time and newer eligible suggestions. No
  tables are added. Apply the migration before releasing the updated page for automatic reopening.
  Older responses remain readable and use the active-confirmation status as a fallback.
- The page refreshes active queries every 60 seconds while visible. A newly published post or
  correction can take up to a refresh interval to appear.
- Production rows and reviewer grants need an authenticated production session for live UI
  verification. Public API probes cannot confirm private reviewer assignments.

## Verification

Use an approved reviewer account to verify pending, reviewed, own-post and caught-up states,
search, paging, confirmation, and two reviewers' independent queues. Also verify that an ordinary
signed-in user is denied the review list. No hosted migrations, permission changes, or production
deployment are part of this implementation.

## Local validation

The full Vitest suite and TypeScript checks pass. All migrations and the review freshness
checks passed in an isolated PGlite database. The Docker PostgreSQL suite requires a running
Docker daemon. Apply the summary-function migration in the target project before deploying
the page to enable automatic reopening.
