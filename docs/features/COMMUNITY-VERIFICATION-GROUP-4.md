# Group 4 — Release evidence

## Subphase commits

- 43a100d feat: purge expired anonymous audit records during activity
- cd8c05e test: verify database permissions and audit expiry
- 6db5be2 fix: avoid offering dismissed original suggestions
- c3706d6 fix: label admin-approved keys without a reviewer count
- 5ffe710 test: include permission and expiry checks in PostgreSQL suite
- e945825 feat: show verification on published analysis results
- 711d720 feat: display community status after publishing
- 8fa6070 fix: clarify reviewer labels and recording matching
- 63da7ad feat: include key details in admin review history
- 6176de6 feat: display reviewed keys in admin history
- 7bd86f3 test: exercise restricted review history
- 6975527 docs: add community verification bulletin draft
- a787442 fix: clear community caches when the account changes
- 1b523e5 style: keep PostgreSQL test command within 120 columns
- f73996c feat: include pending keys in the inline dropdown
- 8bf1be6 feat: confirm existing suggestions from the inline picker
- eb9ffd0 fix: show existing reviewer confirmation
- 129af94 style: keep inline controls within source width
- b622358 docs: update community design status and dependencies
- 77e3657 docs: add community verification release checklist
- 948a7b6 docs: index community verification records

## Verification

- Typecheck, production build and security scan passed.
- Five focused UI tests passed. The local Dark Studio preview and review dialog were inspected.
- The full migration chain and community behavior checks passed in PostgreSQL WASM with
  local auth fixtures. Docker was unavailable, so the Docker suite and true concurrent sessions
  still need verification.
- The full Vitest suite passed 360 tests and failed six. The same six failures reproduced on the
  untouched 6ba042b baseline in Smart Fill and Song Picker tests.

## Release gates

Hosted migration and deployment remain unapproved. Follow the release checklist for the full
PostgreSQL suite, concurrency verification, backup and rollback. Assign an operator for daily
anonymous audit purging during idle periods. The current analysis and post contracts require a
key; publishing a completed result with no key needs a separate upstream contract.
