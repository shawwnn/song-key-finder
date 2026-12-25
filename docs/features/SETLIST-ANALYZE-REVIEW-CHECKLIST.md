# Setlist analysis review checklist

## Local evidence

The in-app browser displayed the real review dialog with fixture data at 390 and 1280
pixels. The mobile view wrapped long choices. Selecting the title and key enabled Apply
choices and handed the title to the picker callback. Escape closed the desktop dialog
and restored focus to Review suggestions. The preview used local fixtures and made no
provider or production requests.

Component tests cover cancellation, stale and expired results, repeated key confirmation,
partial metadata, open drafts, unsupported links and capacity. Analyze save tests cover Smart
Fill replacement consent. The full suite also includes Saved Songs and setlist editing tests.

## Staging review

Use an approved staging environment and authorized videos. Check both mobile and desktop.

- Open Analyze, enter a valid link, and verify the single-link form and batch option.
  Save an authorized result and verify Smart fill, replacement consent and manual editing.
- In a setlist, search for an existing song or explicitly create a new one. Try Smart Fill
  with an empty title and with a typed title and artist. Verify cancellation keeps the draft.
- Save a new link with a manual key. Check the queued label and the processing spinner.
  Confirm the link locks after processing begins and no idle status appears elsewhere.
- Open Review suggestions. Compare the actual entered and detected values. Select a title
  and key, cancel, then repeat and apply. Verify the title opens the existing picker and
  nothing changes until the picker is saved. Confirm a key-only choice is audited.
- Check an empty key, an equivalent enharmonic key, unavailable metadata and an unsupported
  video. Verify the key remains usable when metadata is missing and Edit link opens the editor.
- Fill the shared ten slots with approved test jobs. Check the friendly capacity dialog and
  confirm it does not submit again without a user action.
- Open a review in two sessions. Change the slot in one and confirm the other must review
  the new values. Check revoked access and the 24-hour expiry.
- Navigate with Tab, Shift+Tab and Escape. Check focus after closing and after opening the
  picker. Enable reduced motion and verify the spinner becomes static with a status label.
- Verify personal Saved Songs retains manual title spelling overrides and that other users
  cannot see private setlist comparisons in personal activity.

These staging checks remain pending until an approved environment is available.
