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

Pending implementation. After all acceptance checks pass, replace this section with the
narrative for the group's additional local summary commit.

Explain how integrated tests cover the completed flows, how migration compatibility and
rollback checks support release preparation, and what evidence remains before deployment.
Separate verified local results from any future production checks.

List every subphase commit ID in order with its contribution and connection to the next step.
Record verification commands and results, remaining risks, and the next group or release gate.
