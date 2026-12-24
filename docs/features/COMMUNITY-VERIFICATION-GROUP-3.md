# Group 3 — Dark Studio interface

The Songs page now shows inline key selection, reviewer avatars and confirmation counts.
Details provide suggestions, reviewer actions, matching and admin history. Admin can manage
reviewer grants. Queries are scoped to the signed-in user and summaries are loaded in batches.

## Subphase commits

- 30c046e feat: define typed community verification responses
- 26ad858 feat: read verification summaries in bounded batches
- bd1492c feat: add protected verification action client
- 71b87ba feat: load verification with user-scoped query caches
- f33bae2 feat: add accessible inline key picker
- fa5a4e7 feat: show compact circular reviewer avatars
- ba07be6 refactor: export typed community actions
- 07a0cbe feat: refresh verification after protected changes
- e5d1668 feat: add reviewer and admin key choices
- a84a983 feat: add explicit recording match controls
- 5f436ea fix: allow confirming an unlinked original estimate
- 9059041 feat: add accessible verification details dialog
- 20c1537 feat: confirm proposed key corrections before saving
- 174ca2d feat: compose inline key selection and confirmation controls
- f986907 feat: allow inline verification in song rows
- 85539af feat: refresh verification when posts change
- e4f4e06 feat: show community verification on Songs
- 55e3e1b feat: add protected reviewer administration client
- 0a6d138 feat: add reviewer invitation form
- 769957d feat: list reviewer grants for admins
- 86ede70 feat: add admin reviewer management panel
- 6924c80 feat: add restricted verification history view
- bd0fc44 feat: expose reviewer management in Admin
- 22e0e0e feat: expose review history to admins
- 6db08cf test: cover reviewer choice permissions
- b70bb52 test: cover key picker accessibility and modes
- ef0ad90 test: cover inline correction and avatar overflow
- 29e2db7 style: enforce source line width limits

## Verification and risks

TypeScript and focused component tests passed. Tests cover minor mode, keyboard-accessible
controls, reviewer restrictions, avatar overflow and correction confirmation. The full test
suite and production build are the next gate. Hosted visual review requires an approved test
account and the database migration. No hosted changes were made.
