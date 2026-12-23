# Song title formatting

Status — Title formatting implemented and verified locally in Group 1. Source display remains
part of the setlist review interface in Group 4.

## Approved behavior

- Format manually typed and Smart Fill titles for Setlists and personal Saved Songs.
- Capitalize first and last words and major words. Keep common short articles, conjunctions
  and prepositions lowercase in the middle of a title.
- Preserve proper names and acronyms where their spelling is known. Offer a way to keep
  the user's spelling when automatic formatting is incorrect.
- Show the formatted title before saving. The backend applies the agreed rules and respects
  an explicit spelling override.
- Leave existing titles unchanged until explicitly edited. Selecting a Catalog Song does not
  rename it. Shared title changes remain subject to the existing permissions and workflow.

## Boundaries

The current search normalization trims and lowercases titles for matching. It does not format
display titles. Keep search matching separate from display formatting.

Automatic formatting cannot reliably infer every proper name or stylized title. Preserve the
source title for comparison where available, and let the editor correct the proposed spelling.
Avoid reformatting a title when only unrelated song details are saved.

## Verification to plan

Check manual and Smart Fill entry, backend validation, preview and explicit overrides. Cover
acronyms, punctuation, non-English titles, existing catalog selection and personal saved songs.

## Source display

Show the original YouTube title alongside the formatted suggestion in comparison review when
they differ, so the editor can see exactly what the source returned.
