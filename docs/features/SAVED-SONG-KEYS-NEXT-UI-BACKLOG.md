# Saved Song Keys — next UI feature backlog

Status: planning only; no items below are approved for implementation.

This backlog captures likely next UI improvements after the current personal saved-song feature. Each item needs its own scope review, acceptance criteria, and phase-prefixed checkpoint before implementation.

## Priority 1 — make the current workflow clearer

### 1. Saved-list information hierarchy

Consider a clearer distinction between:

- song title;
- saved key and mode;
- optional YouTube reference;
- Edit and Delete actions.

Keep the current Dark Studio identity and avoid adding origin badges or claims that a manually edited record is verified by analysis.

### 2. Save feedback and recovery copy

Review success, failure, expired-handoff, and sign-in-return wording with real users. The goal is to make it obvious whether a record was actually written, without adding extra dialogs or account concepts.

### 3. Mobile and keyboard polish

Use the G4 findings to decide whether action buttons, form spacing, focus return, or dialog behavior need small fixes. This is the next likely UI work because it improves the approved feature without adding scope.

## Priority 2 — useful library navigation

### 4. Search saved songs

Search by title or key only after the current list is stable and the product owner approves the additional query behavior. Define empty results, clearing search, mobile layout, and whether search is client-side or database-backed.

### 5. Sort or filter

Possible filters include key tonic, Major/Minor mode, and records with/without a YouTube reference. This should not be added together with search without a clear usability reason.

## Priority 3 — analysis productivity

### 6. Reopen analyzed source from Saved Songs

Keep the existing YouTube reference link as the first simple version. A future action could return to Analyze with the URL prefilled, but it must not imply that the old result is still current or automatically re-run analysis.

### 7. Save alternatives deliberately

Only consider this if users need to remember uncertainty. It would require an explicit data-model and UX decision because the current approved record stores one key and one mode, not an alternatives list.

## Explicitly not in this backlog yet

- social sharing or public libraries;
- playlists or folders;
- account deletion and retention changes;
- chord, BPM, or transposition features;
- native mobile applications;
- automatic metadata lookup or title guessing;
- changing the Supabase ownership model.

## Planning rule for the next feature

Before implementation, document the purpose, scope, affected screens, states, data changes, security impact, acceptance criteria, tests, rollback, and human verification checkpoint. Preserve the current feature as the baseline and record actual results separately.
