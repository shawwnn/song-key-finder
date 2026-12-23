# Group 2 — Queue diagnostics

## Phase 4 — Error classification

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 4.1 | Define safe queue error codes in `shared/` | Provider, storage, app and uncertain states are distinct. |
| 4.2 | Map provider errors in `server/providers/` | Known rejection reasons are safe; unknown reasons stay unknown. |
| 4.3 | Test submission and polling in `server/analysis/` | Retry only eligible submissions; polling keeps the same job. |
| 4.4 | Map route storage failures in `server/routes/` | Internal failures are not labeled as provider rejections. |
| 4.5 | Test route error responses | No credentials, paths or raw provider messages escape. |

## Phase 5 — Operations and recovery

| Subphase | Change and likely files | Acceptance |
| --- | --- | --- |
| 5.1 | Add redacted structured queue events in `server/analysis/` | Events contain safe codes and correlation IDs only. |
| 5.2 | Connect processor catch and lease recovery events | Storage failures and uncertain submissions are visible in logs. |
| 5.3 | Add bounded memory and queue-age reporting | No sensitive URLs or tokens appear in diagnostic output. |
| 5.4 | Test interruption, storage outage and retry paths | Known jobs resume; unconfirmed submissions do not auto-resubmit. |
| 5.5 | Document Render log and memory checks in `docs/` | Operators can investigate restarts and queue delays using existing tools. |

## Group review

Memory exhaustion can kill the process before it logs. Use hosting restart and memory evidence
when available. Do not infer OOM from a generic failure or add paid monitoring without approval.
Record actual checks and remaining monitoring limits in the group summary.

## Completion summary

Pending implementation. After all acceptance checks pass, replace this section with the
narrative for the group's additional local summary commit.

Explain how safe error codes connect provider and storage failures to queue recovery, then
how redacted events and resource checks help operators investigate without exposing secrets.
Include the interruption and retry checks.

List every subphase commit ID in order with its contribution and connection to the next step.
Record verification commands and results, remaining risks, and the next group or release gate.
