# Saved Song Keys — focused UI/UX baseline and proposed interactions

Date: 2026-11-21
Status: PROPOSED design reference; source inspection only. No browser, viewport, screen reader, or manual QA verification was performed.

## Inspection overview and screen inventory

The existing product has a shared `AppShell`, landing page, `/analyze` page, and catch-all not-found route (`client/App.tsx`). `AppShell` has a skip link, brand/home link, one Analyze navigation link, and a footer. `/analyze` already implements idle, processing, complete, and error views within one route. The result renders `KeyResult`, optional confidence and alternatives, a limitations note, Analyze another, and Back to home. The landing page has a labeled sample result. These are code-derived observations; actual rendering and interactions were not inspected in a running browser.

The Dark Studio theme uses near-black background/card surfaces, light text, violet primary, and semantic warning/destructive colors (`client/global.css`). `AppShell` uses a 64px sticky header and responsive padding. Analyze uses a `max-w-3xl` content column, stacked controls on small screens, and `sm:` row layouts. `Button`, `UrlInput`, `InlineAlert`, and `ErrorState` establish control and feedback patterns to reuse. Actual contrast ratios, clipping, touch targets, and mobile screenshots remain unverified.

## Proposed placement and navigation

- Add a Saved Songs navigation link to `AppShell`; signed-out users may reach a sign-in prompt, while signed-in users see their own list. Ensure the header still fits at narrow widths.
- On the completed `/analyze` result, add a secondary `Save key` action for signed-in users near `Analyze another song`. Signed-out users see `Sign in to save this key`. Keep the detected key visually strongest. Do not offer Save in idle, processing, error, or the landing page sample.
- The Save action opens a short form or route with title required, the returned key/mode visible, and the analyzed YouTube URL shown as an optional reference. Saving is an explicit second action. If mode is missing, show a clear explanation and route to manual entry rather than guessing.
- On Saved Songs, put `Add song` above the list. Manual form fields: Song title, Key, Mode, optional YouTube URL. Keep manual entry separate from analysis so absence of a URL never blocks saving.
- Each record shows title and key/mode first, then an optional YouTube link. Provide Edit and Delete actions with clear accessible names. Confirm deletion before making the request. Do not add origin or edit-history badges.
- Anonymous analysis remains available. A signed-out completed result encourages Google sign-in to save. The implementation must carry the pending result through sign-in and return to a review form; saving requires a separate confirmation. If restoration fails, show a clear error and manual-entry option. This behavior remains unverified until the OAuth flow is implemented and tested.

## Journey and state matrix

| Surface | State | Visible action and feedback | Verification target |
| --- | --- | --- | --- |
| Analyze | Idle / processing / error | Existing Analyze, Stop, Try again behavior; no Save action | Existing tests plus browser regression |
| Analyze | Complete with key and mode, signed in | `Save key`, `Analyze another song`, Back to home | Save only after a real completed response; focus remains understandable |
| Analyze | Complete with key and mode, signed out | `Sign in to save this key`; no direct write while signed out | Pending result returns to review after Google sign-in, or explicit recovery if unavailable |
| Analyze | Complete without usable mode | Explain missing mode; offer manual entry | No invented Major/Minor value |
| Save form | Untouched / invalid | Title required; key/mode visible; URL optional; errors near fields | Keyboard labels, focus, and valid disabled/submission rules |
| Save form | Saving / saved / failed | Prevent duplicate submission; announce success or actionable failure | No record on cancel or failed request; retry preserves values |
| Saved Songs | Signed out | Sign-in invitation with route back to intended action | No private data shown before auth |
| Saved Songs | Empty / loading / populated / failed | Add action, progress status, own records, retry | No blank page or silent failure |
| Edit | Valid / invalid / saving / failed | Editable title, key, mode, and optional URL | Existing value retained after failure |
| Delete | Confirm / deleting / failed / deleted | Cancel and explicit destructive confirmation | No optimistic permanent disappearance on failure |

## Accessibility and responsive checks for implementation

- Reuse labeled inputs and the existing visible focus-ring pattern; tab order follows visual order. Return focus sensibly after dialogs, save, and delete.
- Use semantic forms, headings, button names, `aria-invalid` and associated error text. Announce async save/list failures and success without trapping focus or relying on color alone.
- At mobile widths, verify header navigation, long song titles/URLs, form buttons, record actions, and confirmation dialog do not clip or create horizontal scroll. At tablet/desktop widths, verify the card/list hierarchy remains clear.
- Test keyboard-only completion, Escape/cancel in dialogs, reduced motion, touch targets, screen reader labels, and actual contrast. Source inspection cannot certify these.

## Prioritized findings and copy audit

| Severity | Evidence and user impact | Recommended scope | Verification |
| --- | --- | --- | --- |
| High for new feature | No auth, saved-song route, or Save action exists in `client/App.tsx` and `Analyze.tsx`. Users currently cannot remember keys in the app. | Add the planned screens/actions after approval. | Manual add, save-from-result, refresh, and own-list QA |
| High for new feature | Analyze URL and result are local state. Navigating to Google sign-in can lose an unsaved result. | Design bounded pending-result handoff through Google sign-in, then review and explicit Save; provide manual-entry fallback on failure. | Signed-out result → Google sign-in → review → Save; cancellation and restoration failure |
| Medium | `Index.tsx` and `AppShell.tsx` still say prototype/sample data while `Analyze.tsx` uses a live API. This may confuse users about what is real. | Separate existing copy correction; do not imply analyzed results are sample data. | Review all visible claims against current runtime and provider evidence |
| Medium | `KeyResult` imports `MusicalKey` from `mock-analysis`, although it renders real results on Analyze. This is a code naming/ownership concern, not proof of mock output. | Consider moving the presentation type to a neutral module during implementation. | Typecheck and result regression tests |
| To verify | No viewport, runtime console, contrast, or assistive-technology inspection was performed. | Run browser inspection during UI implementation and user QA. | Record screenshots, viewport sizes, console findings, and user confirmation |

## Open UX decisions

1. Form presentation: inline on the result versus a dedicated `/saved-songs/new` route. Both signed-in and post-login paths need a review/confirmation form.
2. Google sign-in handoff: choose a minimal short-lived pending-result mechanism, carrying no provider token or secret, and verify success, cancellation, stale data, and failure before advertising seamless return.
3. Mode-unavailable handling: direct Save disabled with explanation and manual-entry path.
4. Keep copy accurate: a saved key is a personal record; the saved list does not claim that every record was analyzed.

D-013 approves the feature capability. The exact placement, route, and wording in this inspection remain design proposals for review before implementation. The signed-out save invitation depends on a verified pending-result handoff through Google sign-in.
