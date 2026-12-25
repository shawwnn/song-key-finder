# Smart Fill song title planning

## Status

Implemented locally on `codex/smart-fill-title-planning`. Existing records remain unchanged.
The branch has not been pushed or deployed.

## Example from the owner

| YouTube title | Song title | Artist |
| --- | --- | --- |
| Rex Orange County - THE SHADE (Official Audio) | The Shade | Rex Orange County |

“Official Audio” describes the video and should not appear in the song title.

## Current behavior

- `client/lib/youtube-title.ts` returns the raw YouTube title and channel name from oEmbed.
- Saved Songs add/edit and `SaveAnalysisResult` assign these values to title and artist.
- `client/lib/use-publish-analysis.ts` automatically publishes the raw title and channel to Songs.
- Setlist Smart Fill and analysis review also use the raw title. The comparison and apply paths must
  agree on the suggested song title.
- `shared/song-title.ts` and the SQL title formatter change capitalization only. They do not identify
  performers or remove recording labels.
- Queue previews and server metadata capture use video titles to identify the video. Channel names are
  not proof of a recording artist.

## Owner decisions

- Separate clear artist and song title pairs. Remove recognizable recording labels such as Official
  Audio, Live, Cover, Acoustic and Remix when they describe the recording. Preserve meaningful words
  in titles such as Live Forever and Cover Me.
- Leave Artist blank when the performer cannot be reliably identified. A channel name alone does
  not establish the performer. Allow manual entry.
- Ask for title review when the title is unclear. For clearly identified multiple songs, join their
  titles with ` & `, as in The Joy & Joy to the World.
- Leave existing posts unchanged until their owners edit them.
- Keep the original video title in queue previews. Use the cleaned song title for Smart Fill,
  automatic Songs publishing and setlist review.

## Metadata options

The current app requests YouTube oEmbed by validated video URL and receives a video title and
channel name. The URL identifies the video. It does not contain a structured song or artist field.
The YouTube Data API can return a title, channel, description and tags, but its video snippet has
no dedicated recording artist field. Descriptions can contain credits, with no guaranteed format.
Public Data API requests require a project API key and consume quota. See the
[video resource](https://developers.google.com/youtube/data/reference/rest/v3/videos) and
[authorization guide](https://developers.google.com/youtube/data/guides/authentication).

The proposed approach uses the existing lookup and conservative parsing, with review for uncertain
titles. Adding a Data API key would require a separate decision about credentials and quota.

## Card layout findings

- Songs uses one third for text and two thirds for the thumbnail on mobile, then a fixed image
  width on desktop (`SongPostRow`). This squeezes long titles.
- Setlist slots also place the thumbnail in the larger column (`SharedSongSlot`).
- Queue previews use two thirds for text and one third for the image, but truncate the title
  (`QueueVideoPreview`).
- Song history and identity cards use their own thumbnail sizing (`SongHistoryDetails` and
  `SongIdentityCard`).

## Card layout decisions

Put the wrapping title above a row of details and thumbnail. Details stack vertically in the left
two thirds and the thumbnail occupies the right third. Use this layout on mobile and desktop for
Songs, setlist slots, queue previews and relevant history cards. Keep each screen's actions and
status controls accessible.

The thumbnail opens the YouTube video. Omit the visible URL text when the thumbnail is available.
Give the thumbnail an accessible link name. Without a valid video, details use the full width.
If the thumbnail fails but the video link is valid, use the full width for details and offer a
compact Open YouTube action so the video remains reachable.

The owner approved keeping the existing metadata lookup, leaving uncertain artists blank, and
joining explicitly identified performers with ` & `. No Google API key is planned.

## Implementation plan

1. Add a shared suggestion function for recognizable recording labels and clear artist/title pairs.
   Preserve meaningful punctuation and join clearly identified song titles and performers with ` & `.
   Return an uncertain result when the title cannot be determined safely.
2. Use the suggestion in Saved Songs, analysis saving, setlist Smart Fill, and automatic Songs
   publishing. Ask for review before publishing uncertain titles. Keep source video metadata for
   queue identification and comparisons.
3. Use the same suggestion for setlist comparison and application. Keep manual values and existing
   posts unchanged unless the user chooses an edit.
4. Align Songs, setlist, queue and history cards around a wrapping full width title and a row with
   two thirds for details and one third for the clickable thumbnail. Hide raw URL text on cards.
   Use full width details and an Open YouTube action when the thumbnail fails.
5. Verify examples, ambiguous titles, multiple songs, missing artists, existing value protection,
   thumbnail failures, keyboard access, and mobile and desktop layouts. Check the build and types.

Each implementation slice should stay within the existing 50 changed source lines and 120 character
line width. Record local commits and a summary for the completed group. No database migration is
expected for these changes because the existing title, artist and URL fields cover the plan.

## Implementation summary

The local commits connect the title suggestion to the existing forms and publishing flow, then
share the card layout across the app.

| Commit | Change |
| --- | --- |
| `78ad380` | Records decisions and identifies recognizable recording labels. |
| `11e29b4` | Builds song suggestions from titles and matching channel names. |
| `4eab078` | Uses the suggestions in setlist Smart Fill. |
| `ffb1462` | Uses them in personal saved song and analysis forms. |
| `496a5a4` | Opens title review for uncertain automatic posts. |
| `6fd51fc` | Uses the same suggestions for setlist comparison and application. |
| `ecb3b05` | Removes bracket labels before evaluating artist separators. |
| `a8399c7` | Adds the shared card layout and thumbnail failure action. |
| `554c597` | Applies the layout to shared Songs posts. |
| `cc86cac` | Applies it to queue video previews. |
| `a3fcbda` | Places queue status in the details column. |
| `5901039` | Updates setlist slots. |
| `342ef47` | Updates history and identity previews. |
| `b260158` | Updates personal saved song cards. |
| `38753b6` | Updates admin saved song cards. |
| `74d31c8` | Preserves explicit performer credits and wraps long card styles. |

The suggestion rules preserve source video titles for queue identification. Channel names help
confirm a clearly separated artist credit, and uncertain credits remain blank. These rules cannot
verify every composition or performer. Editors can correct suggestions before saving.

## Verification

- TypeScript validation passed after the code changes.
- The client and server production builds passed. Vite reported a client bundle size warning.
- Checked the supplied title and medley examples, recording labels, and a cover credit locally.
- Reviewed the shared card in the in-app browser at 360 and 720 pixel widths using temporary
  sample data. The preview files and local server were removed afterward.
- Existing automated tests were not run. No production records or migrations were changed.
