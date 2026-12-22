# Song uniqueness and setlist selection

Status: product discovery. The decisions below describe the intended experience. No application, schema, hosted data or deployment changes are approved by this document alone.

## Goal

Help leaders find and reuse the right song or version, avoid accidental duplicates, and retain useful history. Keep weekly entry quick when the key or video is unknown.

## Current repository behavior

- `songs` contains a UUID and title. Titles are not unique and the table has no key, artist or video fields.
- `setlist_items` references a song and stores optional service key and YouTube URL. The existing save flow looks up the exact title, inserts a song if absent, then writes the slot in a separate request. Concurrent inserts can create duplicate rows. A failed slot write can leave a catalog row behind.
- The current form displays the typed title before the write is confirmed. The exact-title lookup can silently choose the wrong song when titles collide.
- `team_repertoire` is a separate team/song membership table. The current setlist save does not automatically add membership. Admin repertoire management exists separately.
- The setlist has a leader per Praise/Worship section. The section leader is the planned main singer for both slots. Backups are verbal in the first version. `entered_by` records the posting account and does not establish who sang a particular version.
- Personal `saved_songs` records are separate from the shared catalog. Their idempotency keys protect retries of a save operation, not composition uniqueness.
- Recency currently groups by song ID. Duplicate rows can split history. Hosted data was not queried for this study.

## Owner decisions

### Entry and matching

1. Different songs can share a title. Leaders can create a new song during weekly planning without admin approval.
2. Selecting an existing song or creating a new one adds it to the team's repertoire automatically. Reuse existing membership if present.
3. A matching title should show choices. Typo suggestions such as “Did you mean Goodness of God?” are helpful and can be ignored. Never silently rewrite or merge a title.
4. An exact match on title, key and YouTube video should prompt “Use existing song?” Reuse the shown entry when selected.
5. Key, video, artist and song leader can distinguish versions. A change to a suggested key or link creates a reusable version after a successful setlist save. Preserve the previous version and reuse an existing matching combination when available.
6. Key, YouTube link, artist and song leader are optional. The dedicated song-leader field is planned for the last phase. A title-only search shows all matching versions; missing details must not create a new entry automatically. No mandatory artist or songwriter field was requested.
7. Each service has two Praise and two Worship slots. Do not allow the same song twice within one service, including across sections. Distinct songs sharing a title remain possible. The identity rule must specify how different versions of one song interact with this restriction.

### Preview and selection

- Show the team's most recent recorded version first for each match. Show available main singer, service date, key, and YouTube link with thumbnail. Label setlist history accurately when singing was not independently confirmed.
- Offer “View previous versions.” Selecting a version suggests its key and link for the current slot. Both remain editable or removable. Editing the current slot leaves past entries unchanged.
- Show the song title prominently in larger, bold text. The owner also requested emphasis for the leader's song; exact placement remains a UI design detail.
- Clicking the YouTube link should open the video in the YouTube app when supported by the device, with browser fallback. Use a validated HTTPS video link. App launch depends on device settings. Provide accessible labels, keyboard focus and a fallback when a thumbnail is unavailable.

### Admin duplicate bulletin

- Only admins may merge duplicate entries. Preserve setlist references, repertoire membership and correction history.
- A separate future feature shows suspected duplicates as a bulletin on the admin page. An exclamation-mark SVG icon appears in the admin navbar while unresolved concerns exist. Reading the bulletin does not clear the indicator.
- Admins may merge a confirmed duplicate or mark a flagged pair “Not a duplicate.” Record the resolution. Clear that concern from the active monitor only after resolution. Do not auto-merge.
- Email and push notifications are outside the chosen bulletin design.

## Pipeline

1. **Song uniqueness** — settle the exact identity and version rules, including missing fields and URL normalization. Validate existing data and design safe transactional saves and retry behavior.
2. **Song selection and history** — match suggestions, exact-match reuse prompt, latest team preview, previous versions, editable suggestions and automatic repertoire membership.
3. **UI** — typography, leader context, thumbnails, YouTube app/browser behavior, accessibility and responsive states.
4. **Admin duplicate bulletin** — detection, persistent alert, admin-only resolution, audit and safe merging. Implement as a separate feature.
5. **Dedicated song-leader attribution** — last phase. Decide whether to record the person who posted a version, the person who sang it, or both. Keep existing section assignments distinct.

This is the planned order. Implementation, migrations and release require their applicable approvals and verification.

## Remaining design work

- Decide how a shared song and its versions are represented, especially when key, video or artist is missing. Define normalization for title and equivalent URLs pointing to the same YouTube video. Avoid a title-only unique constraint.
- Versions of the same song share history, with version details visible. Specify how versions interact with within-service duplicate prevention. Translations, covers, medleys and arrangements need examples.
- Define how explicit creation works when the user rejects all suggestions, and how ambiguous matches are distinguished without requiring unapproved fields.
- Define safe admin merge, audit and recovery behavior. Review actual data in an authorized test environment before proposing a migration.
- Decide whether to link personal saves to shared songs. This is separate from weekly selection.

## Technical recommendations

Search after a short typing pause, for example 400 ms, and ignore stale responses. Recheck matches on save. Avoid logging raw search text. Similarity is a suggestion, never proof of identity. The delay and similarity threshold are implementation choices.

Use database transactions and appropriate concurrency safeguards once the identity rule is approved. A plain client-side lookup cannot prevent concurrent duplicates. Show pending and failed saves honestly. Validate permissions at the database boundary. Test exact and partial matches, missing fields, concurrent creation, equivalent URLs, failed writes, repertoire membership, repeats, history preservation and admin-only resolution.

## Sources

- [Repertoire plan](./SONG-RECENCY-AND-REPERTOIRE-PLAN.md)
- [Setlist repository](../../client/lib/weekly-setlist-repository.ts)
- [Setlist page](../../client/pages/WeeklySetlist.tsx)
- [Catalog migration](../../supabase/migrations/202612100001_create_song_catalog.sql)
- [Setlist migration](../../supabase/migrations/202612100002_create_weekly_setlists.sql)
- [Repertoire migration](../../supabase/migrations/202612120009_create_team_repertoire.sql)
- [Personal save retry protection](./SAVED-SONG-KEYS-DUPLICATE-SAVE-FIX.md)

## Verification status

Repository code and migrations were inspected. No hosted data was queried, no application tests were run for this documentation-only study, and no schema or application changes were made.

## Owner decision — combined song history

Show the history of versions of the same song together. For example, “Amazing Grace” in G with Video A and in A with Video B appear in one song history, with each service's leader, key and link visible. Versions remain individually selectable. Two genuinely different compositions sharing a title must keep separate histories. The grouping relationship needs to be represented explicitly; title equality alone is insufficient.

## Phase 1 proposal

The [song uniqueness design](./SONG-UNIQUENESS-DESIGN.md) records the optional fields, matching cases, safeguards and remaining decisions. It is a proposal for review.

## Delivery breakout

The [phase plan](./SONG-UNIQUENESS-PHASE-PLAN.md) breaks all workstreams into reviewable sub-phases.
