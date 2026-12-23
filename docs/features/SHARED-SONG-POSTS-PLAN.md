# Shared song posts and setlist editing

Status — Schema direction, migration plan and UI design approved. Implementation has not started.

## Confirmed direction

- All signed-in users can view posted analyses across teams. Guests cannot browse posts.
- The Songs page will offer All Songs and My Posts views. My Posts filters by poster.
- Each poster owns their analysis. Different posts of the same song may have different keys.
- Successful signed-in Analyze submissions should use Smart Fill and save automatically, as requested.
- Only the poster edits their posted analysis.
- Existing private saves remain private until their owners review and publish them.
- Successful setlist analysis also creates a shared post attributed to the submitting user.
- Editing a post leaves other posts and existing setlists unchanged.
- Deleting a post preserves the shared song and setlist history.
- Posters may delete their own posts. Locked setlist results require admin review before application.
- If Smart Fill cannot retrieve a title, keep the result for manual naming before publishing. Artist is optional.
- Reuse the poster's existing post for the same video and detected key. Different posters may publish independently.
- Suggest shared song matches for different videos. Never merge songs automatically by title alone.
- Ask guests for permission to publish after sign-in.
- No user flagging or admin notifications are planned for this release. Different key estimates can be valid.
- Setlist entries have independent service keys. Editing a setlist key leaves the posted analysis unchanged.
- Team members and admins can edit their team’s setlists before the cutoff.
- The cutoff is Sunday at 11 p.m. Asia/Manila for that week. Only admins can edit afterward, with corrections recorded.

## Schema considerations

The existing `saved_songs` table is owner-scoped. The `songs` catalog supplies shared song IDs for setlists, and
`team_repertoire` records team membership in the catalog. A shared post needs its own ID, poster, source,
estimated key and mode, and an optional catalog association. Setlist entries retain their own keys.
Existing private saves need an explicit migration decision before their visibility changes.

## Proposed schema

| Record | Purpose |
| --- | --- |
| `songs` | Keep existing stable catalog IDs for setlists and recency. Link a post to an existing song only after a confirmed match. |
| `song_posts` | New post ID, poster ID, optional song ID, title, optional artist/channel, source URL and video ID, key, mode and timestamps. Keep original detection details separate from editable content. |
| `setlist_items` | Keep the song ID and independent service key and link. An optional post reference can record provenance without making the setlist depend on a post's content. |
| `analysis_queue_entries` | Keep private ownership and temporary results. Track publication using a durable idempotency identifier so retries cannot create extra posts. Do not expose provider IDs. |
| `saved_songs` | Keep existing private records during transition. Owners may explicitly publish a copy. Retire the personal-library interface after migration review. |
| Post history | Record edits and deletion with actor, time and reason where relevant. |

Use the original poster, normalized video ID and original detected key/mode to find duplicate submissions. Handle
concurrent publication atomically. Manual edits must not change the original matching values. Ask before publishing
again when a matching post was previously deleted.

## Access and publication

- Allow signed-in users to read visible posts. My Posts filters by the authenticated poster ID.
- Enforce ownership on writes in the database. No flagging, automatic hiding or admin notification workflow is included.
- Different analyses or keys can be valid. Reuse duplicate submissions from the same poster as described above.
- Publish completed signed-in analyses automatically after obtaining a title. Keep unnamed results available for manual naming.
- Setlist analysis publishes under the submitting user's identity. Setlist access remains team-scoped.
- Guest results remain private until the user consents to publication after sign-in.
- Reuse YouTube Smart Fill title/channel metadata. A channel may differ from the performing artist.

## Weekly editing

Use the service date's Monday–Sunday week in Asia/Manila. At Sunday 23:00, team member edits for that week close.
Admins may make audited corrections afterward. Enforce this using database time on all write paths, including
existing direct writes and privileged functions. Preserve the original planned values and record corrections.

## Migration and rollout

1. Inventory existing private saves, catalog songs and setlist references. Back up before migration.
2. Add post and history tables with restrictive policies and tested publication operations. Leave legacy rows untouched.
3. Offer owners a review-and-publish action for existing saves. Preserve source IDs for retry safety and avoid guessing catalog matches.
4. Connect queue completion and setlist analysis to idempotent publication. Verify ownership, duplicate handling and failure recovery.
5. Release All Songs and My Posts views. Keep legacy access during verification and retire it only after owners can access their records.
6. Test cutoff boundaries and admin corrections, cross-team visibility, guest consent and preservation of setlist history.

## Tradeoffs

The recommended separate post table preserves personal analyses and stable setlist identities. It adds policies,
history and migration work. Reusing `saved_songs` with a publication flag would reduce initial schema work,
but couples legacy private records to public access and requires careful policy changes. Neither option needs
a new service. The separate table can be rolled back by disabling new publication and retaining the legacy records;
once posts are shared, rollback cannot undo information already viewed.

## Approved UI specification

The proposed Songs page uses a compact track list inspired by Weekly Setlist's dark cards, divided rows and
quiet secondary text. Keep Dark Studio colors and Space Grotesk and Inter typography. Use the primary accent
for the selected tab and keyboard focus.

The owner approved a clean YouTube thumbnail on the right. On mobile, start with roughly one third of the row
for text on the left and two thirds for the thumbnail. Allow titles to wrap and place actions below if needed.
On desktop, use one full-width row per song with more room for descriptions. Align 280–320px wide, 16:9 thumbnails
on the right. Thumbnails open the original YouTube video and have no text overlays. When there is no YouTube link,
use the full width for details. When an image fails to load, show a neutral placeholder and Open YouTube link.

All Songs and My Posts share a title/artist search. Each row shows the title, artist or channel when available,
estimated key and mode, poster and source. Only the poster sees edit and delete actions. Editing opens a dialog;
deletion asks for confirmation. After automatic publication, show a link to the post. Keep unnamed results available
for manual naming and make failed publication visible with a retry action.

The owner approved the Songs name, All Songs and My Posts tabs, default All Songs, card details, owner actions,
automatic save feedback with View post, edit dialog, deletion confirmation and title/artist search.
Edit and Delete appear below the row on mobile and only on the viewer's own posts. The edit dialog includes title,
artist, key, mode and source. Ask for confirmation before deleting.

The owner approved 280–320px desktop thumbnails, newest posts first by default, mobile actions below the row,
and a neutral placeholder with an Open YouTube link when thumbnail loading fails.

## Sorting

The owner approved a sort selector and direction button. Sort by song title, date posted or date used.
Date used means the latest service date on which the song appeared in a setlist, using only teams the viewer
belongs to. Exclude future services. Posts linked to the same catalog song share the same date used for that viewer.
Posts without known usage show No recorded use and sort last in both directions.

Keep the selected sort and direction when switching tabs. Existing recency functions read setlist dates with access
checks. Setlist dates represent planned or corrected lineups and may not prove a song was performed. Keep other
teams' restricted history private.

## Publication feedback

- After a successful save, show Analysis saved to Songs with View post.
- For a matching existing post, show Already in Songs with View post.
- For a previously deleted match, ask before publishing again.
- If Smart Fill cannot retrieve a title, open a naming dialog with an optional artist and Publish action.
- Show publication failures and a retry action. Never show saved feedback before the write succeeds.

## Implementation readiness

The inspected server currently registers the single-analysis routes. Queue storage and repository files exist,
but queue routes and completion publication are not wired into the server. Plan the integration boundary before
enabling automatic publication. The working tree contains unrelated setlist changes that must be preserved.

1. Review the current branch and preserve unrelated work. Split database policies, publication, sorting and UI into
   reviewable changes.
2. Validate ownership, concurrent deduplication, private legacy records, deleted-post consent and cutoff enforcement
   against the database before enabling publication.
3. Test queue and setlist publication, title lookup failures, access-controlled recency, null dates and both sort
   directions. Verify mobile and desktop layouts, keyboard access and image failure states.
4. Run the available type checks, tests and build. Obtain approval before applying hosted migrations or deploying.
