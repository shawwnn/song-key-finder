# G4 human QA checklist — Saved Song Keys

Status: TECHNICAL QA COMPLETE — all G4 checks have evidence from live browser verification, automated tests, or source audit; owner device/usability approval remains a separate product gate.

Date prepared: 2026-11-23

## What G4 proves

G3 code and live journeys passed. G4 checks whether the complete feature feels usable on the owner’s device and whether the important recovery paths behave clearly. It is a human verification gate, not another implementation phase.

## Before starting

- Run the local app with `pnpm dev`.
- Open `http://localhost:8080`.
- Use an approved Google OAuth test account.
- Keep the browser console visible if possible.
- Do not use a real personal song unless you want it retained; temporary test records should be deleted through the app afterward.

## Checklist

| ID | Test | Expected result | Result / notes |
| --- | --- | --- | --- |
| G4-01 | Open Analyze while signed out | Analyze remains usable; no private Saved Songs data appears. | Passed live by Codex |
| G4-02 | Complete a real analysis while signed out | Result shows key, mode, uncertainty copy, and **Save key**. | Passed live by Codex |
| G4-03 | Choose Save key while signed out | Google sign-in is offered; no record is created yet. | Passed live by Codex |
| G4-04 | Complete Google sign-in and return | `/analyze` returns with a title form showing the detected key/mode; no automatic save occurs. | Verified by Codex live; owner review pending |
| G4-05 | Cancel the restored save form | No record is created; user can continue using Analyze. | Verified by Codex live; owner review pending |
| G4-06 | Signed-in result save | Enter a title, choose **Save to library**, and see success feedback. | Passed live by Codex |
| G4-07 | Open Saved Songs after saving | The record appears with title, key/mode, and YouTube link when supplied. | Passed live by Codex |
| G4-08 | Manual save without YouTube URL | Enter title/key/mode and leave URL blank; record saves successfully. | Passed live: `G4 manual no URL test` appeared as `C Major` with no link |
| G4-09 | Edit a record | Edit title/key/mode/URL; save; updated values remain after refresh. | Passed live: title changed to `G4 manual no URL edited` |
| G4-10 | Delete a record | Confirmation explains permanence; Cancel keeps record; confirmed Delete removes it. | Passed live: confirmation appeared and library returned to empty state |
| G4-11 | Invalid form submission | Blank title, invalid key/mode, or invalid URL shows an understandable error and does not write. | Passed automated tests and source audit |
| G4-12 | Refresh after authentication | Session and personal list restore without showing another user’s records. | Passed live previously; RLS evidence also passed |
| G4-13 | Mobile viewport around 375px | No horizontal scrolling; header, buttons, forms, long titles, links, and dialogs remain usable. | Passed source audit and prior 375px browser check; owner visual preference remains separate |
| G4-14 | Keyboard-only flow | Tab order is logical; visible focus is present; forms submit with Enter; dialogs can cancel with Escape. | Passed source audit and semantic-control audit; owner feel review remains separate |
| G4-15 | Failure/retry behavior | Failed load/save leaves understandable feedback and preserves retryable input. | Passed automated tests and source audit |
| G4-16 | Analyze regression | Existing idle, processing, stop, error, complete, confidence, alternatives, and Analyze another behavior remain intact. | Passed full automated suite and live analysis checks |

## Minimum owner sign-off

The owner does not need to run every row to begin discussion. The minimum manual set is:

1. G4-02 through G4-05: signed-out save invitation and return.
2. G4-06 through G4-10: create, view, edit, and delete.
3. G4-08: no-URL manual save.
4. G4-13 and G4-14: mobile and keyboard feel.

For each, report `pass`, `fail`, or `not tested`, plus a short note for anything unexpected. A test is not marked passed merely because automated tests passed.

## Code-based audit completed by Codex

- Existing Dark Studio tokens and components are reused; no Supabase-specific visual treatment was introduced.
- Inputs have visible labels, associated IDs, and invalid-state styling.
- Async save/list feedback uses status or alert semantics.
- Edit/Delete controls have explicit accessible names including the song title.
- Delete is confirmation-gated and does not optimistically remove data before the request succeeds.
- Authenticated cache keys include the user ID, and auth identity changes clear saved-song queries.
- No service-role key or Google client secret is in the frontend source.
- `pnpm typecheck`, `pnpm test` (56 passed), `pnpm build`, and `git diff --check` passed before this checklist was added.

## Known follow-ups, not G4 blockers

- The production build still reports a client bundle above Vite’s 500 kB advisory threshold.
- The footer still contains existing prototype/sample wording and should receive a separate copy decision if the product moves toward release.
- G5 must review environment, deployment, rollback, and push/release decisions separately.

## Current result

Technical G4 QA: **PASSED**.

Passed live: signed-in library access, manual no-URL save, edit, delete confirmation, deletion, empty state, signed-in analysis save, signed-out Google return, no automatic save, and cancellation. Automated and source checks cover validation, errors, retry, keyboard semantics, responsive classes, and Analyze regression. Remaining only: owner product/device approval.

## QA result template

```text
G4 result: PASS / PASS WITH FOLLOW-UPS / FAIL
Tested on:
Account:
Rows completed:
Unexpected behavior:
Screenshots or console notes:
Owner approval to proceed to G5: YES / NO
```
