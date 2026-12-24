# Feature documentation index

## Current source of truth

- [Saved Song Keys — final implementation record](./SAVED-SONG-KEYS-FINAL-IMPLEMENTATION.md) — current behavior, architecture, evidence, commits, and remaining verification.
- [Admin Saved-Song Access PRD](./ADMIN-SAVED-SONG-ACCESS-PRD.md) — phased plan for admin authorization, UI, idempotency, and deduplication.
- [Weekly setlist rollover and history](./WEEKLY-SETLIST-ROLLOVER-AND-HISTORY.md) — product rules, deployment evidence, and remaining verification.
- [Shared setlist editing](./SHARED-SETLIST-EDITING.md) — permissions, audit behavior, and deployment notes.
- [Song uniqueness production rollout](./SONG-UNIQUENESS-PRODUCTION-ROLLOUT.md) — hosted evidence and recovery notes.
- [Song uniqueness release checklist](./SONG-UNIQUENESS-RELEASE-CHECKLIST.md) — local verification and release steps.
- [Shared song integration summary](./SONG-UNIQUENESS-SHARED-INTEGRATION-SUMMARY.md) — connected commits and test evidence.

- [Community key verification](./COMMUNITY-VERIFICATION-EXECUTION.md) — local execution and group summaries.
- [Community verification release checklist](./COMMUNITY-VERIFICATION-RELEASE.md) — rollout and rollback gates.

## Supporting records

- [Flexible service setlists](./FLEXIBLE-SERVICE-SETLISTS.md) — service categories, admin creation, and weekly navigation.

- [Supabase design](./SAVED-SONG-KEYS-SUPABASE-DESIGN.md) — approved table and RLS design.
- [RLS evidence](./SAVED-SONG-KEYS-RLS-EVIDENCE.md) — recorded authorization checks.
- [OAuth runbook](./SAVED-SONG-KEYS-OAUTH-RUNBOOK.md) — Google sign-in setup and callback notes.
- [UX baseline](./SAVED-SONG-KEYS-UX-BASELINE.md) — UI inspection and accessibility baseline.
- [Phase 1 QA checklist](./SAVED-SONG-KEYS-PHASE1-QA-CHECKLIST.md) — manual verification for the first UI slice.
- [G4 QA checklist](./SAVED-SONG-KEYS-G4-QA-CHECKLIST.md) — historical manual verification record.

## Proposed features

- [What's New bulletin](./WHATS-NEW-BULLETIN-PLAN.md) and [setup guide](./WHATS-NEW-SETUP.md) — local implementation.

- [Queue failure experience](./QUEUE-FAILURE-UX-PLAN.md) — three designs and failure-handling decisions.

- [Song row layout plan](./SONG-ROW-LAYOUT-PLAN.md) — scoped Spotify-style rows for Songs and setlists.

- [Track Song Recency and Plan Your Repertoire](./SONG-RECENCY-AND-REPERTOIRE-PLAN.md) — phased discussion draft for weekly setlists, personal song recency, and future email notifications.

## Historical planning and review

The remaining `SAVED-SONG-KEYS-*.md` files preserve approved scope, decisions, implementation slices, and review evidence. They are retained for traceability. Use the final implementation record for the current state instead of reopening completed planning documents.

When a new feature begins, create a new feature document or revision record and link it here. Do not rewrite the original approved baseline or delete evidence that explains a past decision.
