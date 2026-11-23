# Smart UI Phase 1 — manual QA checklist

Status: READY FOR MANUAL REVIEW; do not mark passed until each observed result is confirmed.

## Scope

This checklist covers only:

- named success toasts for add, edit, and delete;
- analysis-result save toast;
- saved-row key styling;
- `Maj`/`Min` row labels;
- title wrapping and action grouping.

It does not cover YouTube title preview, Smart fill, Artist, mobile hamburger navigation, or homepage changes.

## Before testing

1. Start the app with `pnpm dev`.
2. Open `http://localhost:8080`.
3. Sign in with an approved Google test account.
4. Use temporary test records only; delete them at the end.

## Checklist

| ID | Action | Expected result | Result / notes |
| --- | --- | --- | --- |
| P1-01 | Open Saved Songs while signed in | Page loads and shows the personal library. | ☐ |
| P1-02 | Add a manual song with `Major` mode | A bottom-right toast names the song, for example `Sample ballad added`. | ☐ |
| P1-03 | Add a manual song with `Minor` mode | Toast names the song; row shows the tonic prominently and purple `Min`. | ☐ |
| P1-04 | Inspect a Major row | Row shows purple `Maj`; forms still use full `Major`. | ☐ |
| P1-05 | Inspect a Minor row | Row shows purple `Min`; forms still use full `Minor`. | ☐ |
| P1-06 | Edit a saved song title or key | After the request succeeds, a bottom-right toast names the updated song, for example `Sample ballad updated`. | ☐ |
| P1-07 | Delete a saved song | Confirm deletion; after the request succeeds, a bottom-right toast names the deleted song. | ☐ |
| P1-08 | Cancel deletion | No delete toast appears and the row remains. | ☐ |
| P1-09 | Save from a completed Analyze result | After explicit save, a bottom-right toast names the added song. | ☐ |
| P1-10 | Inspect a long song title | Title wraps without hiding the key or shrinking the key block. | ☐ |
| P1-11 | Inspect a row with a YouTube URL | YouTube, Edit, and Delete actions are grouped on the right. | ☐ |
| P1-12 | Inspect a row without a YouTube URL | Edit and Delete remain usable; layout does not show a broken link. | ☐ |
| P1-13 | Trigger a failed save or edit if possible | No success toast appears; the existing error feedback remains truthful. | ☐ |
| P1-14 | Refresh Saved Songs | Saved rows retain the same key styling and labels. | ☐ |

## Pass criteria

Phase 1 passes when:

- add, edit, analysis-save, and delete success toasts appear only after successful requests;
- each success toast names the relevant song;
- Major rows say `Maj`, Minor rows say `Min`;
- forms and analysis results still say `Major` and `Minor`;
- long titles and optional URLs do not break the row layout;
- cancelling deletion creates no success toast and preserves the row.

## Result template

```text
Phase 1 result: PASS / PASS WITH FIXES / FAIL
Browser/device:
Rows tested:
Unexpected behavior:
Owner approval to commit: YES / NO
Owner approval to push: YES / NO
```
