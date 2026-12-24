# Song row layout plan

## Status

The product owner approved all four decisions below. The scoped layout is
implemented locally and awaits release review.

## Existing behavior

- `SongCardLayout` places a full-width title above details and a right-hand
  thumbnail. It is shared by Songs, setlists, queue previews, history, identity
  previews, and saved/admin views.
- `SongPostRow` owns Songs metadata and owner edit/delete actions, including
  delete confirmation.
- `SharedSongSlot` owns setlist position, editing and removal controls.
  Setlist queue status is rendered separately by the editor.
- `SongVideoThumbnail` already links to YouTube and handles image errors.

## Recommendation

Introduce a scoped leading-thumbnail layout for Songs and setlists. Preserve
the existing default for other consumers. Share presentation and thumbnail
handling while leaving permissions, editing, and confirmation in their current
owners. No database, API, migration, or new dependency is expected.

Use a bounded landscape thumbnail, approximately 80 × 45 px on mobile and
96 × 54 px on desktop. Allow text to wrap with a flexible minimum-width-zero
column. Keep action targets approximately 44 px. At narrow widths prioritize
readable titles over extra metadata. Avoid a full-row click target because
thumbnail links and action menus have independent behaviors.

## Mobile sketches

### Songs

```text
[ thumbnail ▶ ]  The Shade                 ⋯
                 Rex Orange County
                 A# Major
```

### Setlist

```text
PRAISE                         Leader Myra
[ thumbnail ▶ ]  01  The Joy                ⋯
                     Key · Not set
                     Leader · Myra
```

Desktop can retain the same bounded thumbnail and use additional width for
metadata. Consider a separate key column only if it improves alignment.
Section-level swap remains at section level.

## Visual direction

Retain Dark Studio tokens from the existing theme. Approximate colors are
background #0b0c0f, surface #111318, text #eff1f5, muted #969eb0, accent
#808efa, and border #272c34. Use existing typography and spacing. Prefer light
row separators to nested cards and avoid oversized thumbnails or empty slots.
Keep visible focus, descriptive thumbnail links, and keyboard-accessible menus.

## Approved decisions

1. Collapse the thumbnail space without a video. Offer Open YouTube when an
   image fails.
2. Put setlist edit, history, and remove in the overflow menu. Preserve
   permissions, confirmations, and processing locks. Keep progress visible.
3. Show title, artist, and key on Songs, with owner and recency as subdued
   metadata. Put owner actions in a menu and retain delete confirmation.
4. Scope the rollout to Songs and setlists. Leave queue, history, and
   saved/admin views unchanged.

## Implementation and verification

After approval, add the scoped layout and test it at 320 px, typical mobile
width, and desktop. Check long titles, missing and broken thumbnails, keyboard
navigation, menu focus, owner permissions, deletion confirmation, setlist
ordering, editing, and active queue status. Run the repository's available
type checks, tests, and build. Review screenshots before rollout.

## Design risks

A square crop can obscure YouTube artwork. A proportional thumbnail can grow
too large on desktop. Dense menus can hide frequent actions. Validate the
bounded landscape layout and action discoverability with real content.

## Implementation record

The shared `SongRowLayout` provides the bounded leading thumbnail and flexible
text. `SongPostRow` uses `SongPostActions` for owner-only edit and confirmed
delete. `SharedSongSlot` retains its editing, removal, and history behavior.
Other consumers retain `SongCardLayout`.

Focused tests cover linked and missing thumbnails, fallback links, owner
actions, deletion confirmation, and read-only history. The complete test
suite also contains pre-existing failures in Smart Fill and song-picker
expectations. Compare with the unmodified baseline before release.
