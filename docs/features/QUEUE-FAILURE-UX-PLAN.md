# Queue failure experience

## Status

The product owner approved option B and all interaction decisions. The
implementation is complete locally and awaits release review.

## Current behavior

- The activity sheet renders all entries together in `QueueActivityPanel`.
  Its header button appears only while entries are pending.
- `QueueEntryRow` offers Retry for every failure. It is also used on Analyze.
- Setlists already distinguish unsupported videos in `SetlistQueueFailure`
  and offer Edit link. An uncertain submission requires confirmation before
  retrying there.
- The server maps recognized provider reasons to safe failure codes. Some
  submission HTTP statuses also map to `UNSUPPORTED_SOURCE`, which does
  not establish that the video is a tutorial or contains no music.
- Failed and completed results remain available for 24 hours. Pending entries
  do not consume extra slots when they become terminal.
- The app cannot reliably determine whether a video is a song from its title
  or a returned key alone. A provider may return a key for speech or mixed audio.

## Proposed behavior

Group active entries, completed results and failed entries. Show a group only
when it contains entries. Keep processing animation and reduced-motion support.
Use an amber warning icon and text for unsupported or unavailable videos,
and a restrained red error treatment for analysis failures. Include plain-language
reasons and actions. Never rely on color alone.

Share failure classification and action policy across the activity sheet,
Analyze results and setlist feedback. Unsupported sources should lead to a new
link. Transient failures can offer retry after existing automatic attempts.
Confirm uncertain submissions before creating another job. Do not claim an
unsupported video when the provider gives no specific reason.

## Design options

### A — Grouped activity list (recommended)

```text
Analysis activity
In progress (1)
  [thumb] Grace       Processing ◌
Results (1)
  [thumb] The Joy     G Major
Needs attention (1)
  [thumb] Tutorial    ⚠ Video unavailable
          Try another link
```

All relevant groups are visible in one scroll. Use light separators and a
warning accent on the affected row. Omit empty groups.

### B — Filter tabs (selected)

```text
Analysis activity
[ Active (1) | Results (1) | Failed (1) ]
[thumb] Tutorial
        ⚠ Video unavailable
        Try another link
```

Compact with many entries, but failures can be hidden behind a tab. Select
Active by default and show a failure count when present. Hide empty filters.

### C — Attention summary

```text
Analysis activity
⚠ 1 analysis needs attention    [Show]
In progress
  [thumb] Grace       Processing ◌
Results
  [thumb] The Joy     G Major
```

Expand the summary to reveal failed rows and actions. This saves space when
failures are rare but adds a tap. Hide the summary when no failures exist.

## Design references

- Mobbin error-message patterns https://mobbin.com/glossary/error-message
- Mobbin segmented controls https://mobbin.com/glossary/segmented-control
- Mobbin banners https://mobbin.com/glossary/banner

These are pattern references. The layouts above are proposals for SongKeyFinder.

## Visual direction

Reuse Dark Studio background #0b0c0f, surface #111318, text #eff1f5,
muted #969eb0 and accent #808efa. Use accessible amber for warnings and the
existing destructive token for failures. Keep Inter body text and Space
Grotesk headings. Use left-aligned titles, small landscape thumbnails and
clear action labels. Avoid large red panels for every failed row.

## Approved decisions

1. Use option B, with Active, Results and Failed tabs.
2. Unsupported videos should offer Try another link without automatically
   retrying the same video. Temporary failures may retry under the existing
   retry policy.
3. Keep the activity button visible with a warning count when only failures
   remain, until those results expire.
4. Do not reject videos solely because the title suggests a tutorial.
   A successful provider result remains an estimate.

## Approved tab interactions

Open Active when work is pending, otherwise Failed when failures exist,
otherwise Results. Keep the selected tab until it becomes empty, then select
the next preferred nonempty tab. Hide empty tabs.

Try another link opens a fresh Analyze form. The failed entry remains available
for reference. An uncertain submission requires confirmation before retry.

## Verification after approval

Test mixed and empty groups, failed-only access, retry and uncertain submissions,
unsupported reasons, missing thumbnails, 24-hour expiry and keyboard navigation.
Verify mobile sheet and desktop panel layouts. Review provider evidence before
adding any new unsupported classification.

## Implementation and verification record

The activity sheet uses status tabs and keeps a warning entry point visible
when only failures remain. Analyze and the sheet share failure actions, and
setlist feedback shares the unsupported-source classification.

TypeScript, the production build and seven focused tests passed. The full suite
reported 339 passing and six failing tests. The six failures also occurred on
the preceding commit in Smart Fill and song-picker tests.

No provider classification or database changes were made. A tutorial that
receives a valid key from the provider can still appear as a successful
estimate. Verify actual provider responses before adding content detection.
