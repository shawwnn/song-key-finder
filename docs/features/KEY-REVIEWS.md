# Key Reviews

## Existing production foundation

The production reference contains the song_posts read model, private community reviewer registry,
reviewer-context RPC, confirmation RPCs and the shared SongRowLayout used by Songs. The community
release record reports that migrations through 202701010031 were applied to production Supabase.
Personal reviews reuse the existing reviewer registry and add private review records.
The queue RPC reads those records and the existing confirmation summaries.

## Experience

The /key-reviews page checks the signed-in user's reviewer context before reading the personal queue.
Unconfirmed recordings come first, followed by confirmed recordings awaiting this reviewer's action.
Within each group, the oldest pending reviews come first. Matched posts share one entry, and reviewers'
own submissions are excluded. Search, pagination and a Reviewed view are available.

Songs shows recordings with at least one active confirmation of the displayed key. Admin approval
alone does not qualify. My Posts at /my-posts lets owners manage submissions before and after review.
Signed-in users can open My Posts from the main navigation or menu. Each post shows Awaiting review
or Confirmed when confirmation data is available. Confirmed posts appear in Songs.
Songs and My Posts allow correction suggestions. Reviewers confirm keys in Key Reviews.

Reviewers can complete a review by confirming a key, submitting a correction or acknowledging a new
suggestion while keeping their own. A new suggestion from another person or a changed displayed key
can reopen a review.

## Known contract limits

- Existing post rows require a detected key. Analyses with no detected key cannot appear until the
  existing post contract supports them. This page does not change that contract.
- Migrations 202701020002 through 202701020011 introduce personal review records and the queue RPC.
  Verify the full migration sequence in a disposable database before any hosted rollout.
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

TypeScript validation, the production build and 375 Vitest tests passed. All 217 migrations replayed
in isolated PGlite, and focused personal queue checks passed. A fixture browser preview covered
confirmation and the Reviewed view. The Docker PostgreSQL suite and focused personal queue checks
also passed. Hosted authenticated verification remains pending after Render's startup screen.
No hosted migration or deployment was performed.

## Local visual review

The desktop Key Reviews page and confirmation dialog were inspected in a local browser using
fixture reviewer data. The Dark Studio colors and typography fit the existing interface.
The shared /key-reviews route shows each authorized reviewer's personal queue.

Recommended improvements remain open

- Align the key and Review key action across rows to make recordings easier to scan.
- Distinguish unconfirmed recordings from recordings confirmed by another reviewer.
- Give Major and Minor explicit choices and clarify how to suggest a correction in the dialog.

Mobile visual review and keyboard interaction review remain pending.
