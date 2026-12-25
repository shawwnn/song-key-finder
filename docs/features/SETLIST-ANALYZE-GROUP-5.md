# Group 5 — Verification and release

## Phase 10 — Integrated checks

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 10.1 | Add isolated SQL integration checks for the full review lifecycle | Expiry, stale data, permissions and key preservation pass. |
| 10.2 | Add simulated provider and storage failure scenarios | Timeouts, uncertain submission, retries and partial lookup are covered. |
| 10.3 | Add end-to-end form regression checks | Setlists, Analyze and Saved Songs retain their approved behavior. |
| 10.4 | Document manual mobile and desktop checks | Keyboard, modal focus, status and title overrides are covered. |

## Phase 11 — Rollout preparation

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 11.1 | Document migration order and compatibility | Older and newer app versions can coexist during rollout. |
| 11.2 | Document rollback and queue recovery | Disable new comparisons without deleting saved data or duplicating jobs. |
| 11.3 | Record verification and release evidence | Link actual commands, results, limitations and monitoring steps. |

## Group review

Run typecheck, full tests, build and isolated database checks. Review the deployment and rollback
plan with the owner. Production migrations, pushing main and Render deployment require explicit
approval. A post-deployment smoke test must respect provider quotas and use authorized videos.

## Completion summary

Group 5 local verification and release preparation are complete. The integrated SQL lifecycle
checks a saved manual key through metadata capture, review, audited application, expiry and
access revocation. The simulated provider and storage tests exercise recovery without a
second submission. UI regression tests protect open drafts and the existing Analyze Smart
Fill flow. The browser checklist records the local preview and the remaining staging checks.

The rollout plan puts the migrations before the matching application and keeps the queue
disabled until approval. It explains how to pause all queue processing, preserve stored
data and resume known jobs safely. The release evidence separates local checks from staging
and production decisions.

The local commits connect the checks and release preparation in this order.

- `b522b71` adds the complete comparison lifecycle SQL test.
- `2429e91` checks provider timeouts and storage failures around that lifecycle.
- `a3a6ae8` checks that field drafts prevent review handoffs.
- `a9c7d33` verifies Analyze Smart Fill and replacement consent.
- `5cc7b73` records the mobile and desktop preview and staging checklist.
- `783c775` documents migration order, compatibility, monitoring and rollback.
- `8b54595` collects the verification evidence and outstanding release gates.

### Verification and limits

`pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm security:scan` passed locally.
The suite passed 115 files and 338 tests. The scan checked 803 files for known credential
patterns. The build reported a large client chunk and npm environment warnings.

An isolated PGlite 0.6.4 runtime applied 161 migrations, passed all 23 top-level SQL
tests and matched the 14 shared title examples. The in-app browser checked the review
dialog with local fixtures at 390 and 1280 pixels.

See [release evidence](./SETLIST-ANALYZE-RELEASE-EVIDENCE.md),
[the review checklist](./SETLIST-ANALYZE-REVIEW-CHECKLIST.md) and
[the rollout plan](./SETLIST-ANALYZE-ROLLOUT.md). Hosted Supabase, concurrency,
live provider behavior and the full staging checklist remain unverified. The owner must
review the rollout plan and approve production migrations, push, deployment and queue
enablement. None of those production actions were performed.
