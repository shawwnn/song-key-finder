# Compact Setlist Editor

Status: Implemented and verified locally. Awaiting owner review.

## Decisions

- New songs inherit the Section Leader automatically. Manual choices and clears survive changes.
- Show title, key, YouTube link and Song Leader in compact rows.
- Use an actions menu for editing, removal and history. Group additional fields in an accordion.
- Before changing a Section Leader, list affected inherited songs and their new leader in a modal.
- Skip the modal when no songs are affected. Clearing a leader also warns about affected songs.
- Keep legacy unknown assignments unassigned until explicitly updated.

## References

- [Spotify playlist details on Mobbin](https://mobbin.com/explore/screens/2bb3fc0f-a451-4de3-b8dd-f67971e18433)
- [Mobbin dropdown menus](https://mobbin.com/glossary/dropdown-menu)
- [Mobbin bottom sheets](https://mobbin.com/glossary/bottom-sheet)

## Boundaries

Preserve readable text, keyboard navigation, existing permissions and audit behavior.
No production deployment is approved by this plan.

## Linked-song preview layout

The owner selected horizontal cards. Linked songs show their summary and actions
in the left third and a clickable YouTube thumbnail in the right two thirds.
Sections use the full available width. Linked songs keep the horizontal layout
on small screens. Clicking the thumbnail opens YouTube. Songs without a valid
link stay compact. A failed thumbnail still links to the video. The key is always
shown, with “Not set” for an undeclared key. The song editor labels its input
“Song title” and provides an outlined Cancel button.
