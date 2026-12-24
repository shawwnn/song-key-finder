# Analyze form and setlist experience

Status — Product decisions confirmed. Ready for a later implementation breakdown; no setlist-form
implementation has started.

## Purpose

Preserve the familiar Analyze experience while supporting the shared queue. Explore how to reuse
its useful fields and actions in setlist editing. This plan covers interface decisions and form
reuse. Queue correctness remains in the [queue ticket](./YOUTUBE-ANALYSIS-QUEUE-PLAN.md).

## Current behavior

- When the queue is enabled, `AnalyzeRoute` selects `QueueAnalyze`, which displays a multiline
  link field and recent results. The earlier `Analyze` page uses `UrlInput` and a richer flow.
- Smart Fill remains in `SaveAnalysisResult`. It retrieves YouTube title and author metadata for
  the save form. It is available after opening Save key for a completed result, subject to access.
- `SetlistQueueStatus` already supports analysis status and an Analyze action. The existing setlist
  editor has separate key and link controls. A shared form experience needs further design.

## Pipeline order

1. **Queue result navigation and video previews — complete and deployed.** Commit `76ac370` routes
   View post to the matching Songs post and shows a detected title, link and thumbnail before queue
   submission and in queue activity.
2. **Link-first setlist song form — approved direction, next subgroup.** Put the optional YouTube
   link at the top as the visually primary input, with an explicit Smart Fill action directly below.
   Keep the required song title the most prominent remaining field. Add compact Artist / channel,
   optional key and leader fields. Keep Smart Fill distinct from key analysis and keep the existing
   Analyze page flow intact.
3. **Setlist analysis handoff — part of the setlist editor subgroup.** Preserve current queue
   ownership, authorized-editor rules, processing locks and safe application of estimated keys.

The owner approved removing the “View previous versions” shortcut from the song form while keeping
stored correction history. The exact button label does not appear in the current client source, so
trace the screenshot control to its component before implementation; do not remove audit records.

### Confirmed form direction

- The YouTube link stays optional and visually primary. Smart Fill is an explicit action under the
  link; it suggests title and YouTube channel name, not a musical key.
- The title remains required and is the largest of the remaining fields. The optional Artist /
  channel field and key stay compact. Store Artist / channel with the shared song; adding it needs a
  schema change because the current setlist song model stores only title, key and link.
- If a title or Artist / channel value is already entered, show the actual detected values and let
  the editor choose which values to keep or replace.
- One Add song action saves the chosen title, Artist / channel, optional link and any manual key.
  Smart Fill does not save on its own. If metadata lookup fails, retain the link and allow manual
  entry before saving.
- For matching titles, show candidate shared songs and require either an explicit existing-song
  choice or Create new. Do not silently reuse the first exact-title record.
- Match candidates by case-insensitive exact title after trimming and collapsing spaces. Keep
  punctuation significant; do not show fuzzy matches. Show every exact-title candidate with its
  Artist / channel value when available.
- Use the existing Praise/Worship section leader for its songs. If no section leader is assigned,
  offer a per-song leader choice from that team's roster. The current model has no per-song leader,
  so this needs a data-model change.
- Keep the queue's existing rules: queue a linked song for key analysis when no key is set; preserve
  manual keys; allow changing the link while queued, then lock it when processing starts; recheck
  the link and key before applying an estimate.
- If a link change produces new detected title/key values, show those actual values and allow a
  choice between the current values and the new result before saving the changes.
- Apply the owner's previously approved song-title casing rule to manually entered and Smart Fill
  titles on the server: capitalize title words and keep ordinary prepositions lowercase.

## Scope and boundaries

- Preserve existing Analyze capabilities, including Smart Fill and saving results.
- Consider a single-link form with an optional way to add more links. Compare it with a visible
  multi-link form on mobile and desktop before choosing a layout.
- Decide which fields belong in a setlist song editor and which actions should remain contextual.
  Reuse metadata lookup and validation where appropriate. Protect manually entered values.
- Keep queue admission, ownership, retries and provider processing in the queue ticket. Its
  suspected guest-session defect needs verification there.
- Preserve existing setlist permissions, manual keys and approved link locking during processing.

## Open decisions

All product decisions from this grilling round are resolved. Copied Messenger text keeps the current
title, key and link format. Artist / channel and per-song leader details stay in the app.

## Implementation breakdown constraints

- Split the setlist editor subgroup into small, reviewable subphases with no more than 50 changed
  source-code lines per subphase and a maximum line width of 120 characters.
- Commit each completed subphase locally. At the end of the major subgroup, add a separate summary
  commit describing each subphase commit and how the changes connect.
- Continue through small subphases without pausing. Pause at the next major subgroup boundary or
  when a new product decision needs the owner's input.
- Do not start implementation until the owner asks to proceed with the breakdown and implementation.

## Verification for a future implementation

- Compare the approved form on mobile and desktop, including keyboard and error states.
- Verify Smart Fill remains reachable, handles lookup failures and asks before replacing typed text.
- Verify multiple links share one guest session and show every accepted entry.
- Verify setlist edits respect permissions, preserve manual keys and reject stale analysis results.
- Follow the existing subphase limits and local summary commit process when implementation starts.
