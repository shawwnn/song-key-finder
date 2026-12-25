# Setlist Analyze Form Integration — Implementation Summary

## Status

Implemented locally on `codex/setlist-smart-fill`, based on production `main` at `76ac370`.
This work has not been pushed or deployed.

## Delivered behavior

- The add-song step starts with the optional YouTube link, then Smart Fill, then the title input
  and matching choices.
- Smart Fill presents the detected title and YouTube author/channel as separate choices. Users
  can keep or apply each value independently. Existing values are kept by default.
- The details step shows the YouTube link first, Smart Fill below it, then the title, Artist /
  channel, and optional key. The link has a larger input treatment than the other fields.
- Existing title matches are shown only when their normalized title is an exact match. Punctuation
  remains significant in the existing server comparison. Creating a new song remains an explicit
  action.
- The existing section or per-song leader control remains available in the details step.
- Removed “View previous versions” from this form. Stored correction history and its data paths
  remain unchanged.
- A valid link with no manual key continues through the existing setlist queue behavior.

## Subphase commits and how they connect

1. `a12f5c5` makes the YouTube field prominent and surfaces Artist / channel.
2. `4486909` orders the details step as link, Smart Fill, title, and other fields.
3. `111ef49` adds independent keep/use choices for the title and channel metadata.
4. `71019b0` removes the obsolete history button while keeping history storage intact.
5. `8eaf499` limits reuse suggestions to exact title matches and preserves explicit creation.
6. `cfa5722` brings link and Smart Fill into the initial step before title search, so metadata can
   inform matching before a saved song or new song is chosen.
7. `7b7291b` orders the remaining details as title, Artist / channel, then key.

Together, the first-step flow gathers video metadata before matching; the details step lets the
editor review and adjust the same saved values; exact matching provides the explicit existing-song
or create-new decision; and the established leader and queue paths continue after save.

## Verification

- `pnpm typecheck` passed after each code subphase.
- `pnpm build` passed for both client and server.
- `git diff --check` passed for each subphase.
- Changed source lines stayed within the 50-line subphase cap and 120-character line width.
- Tests were not run.

The build reported the existing client bundle size warning (one minified chunk exceeds 500 kB).
