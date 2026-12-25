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

## Completion summary

Group 2 is complete locally. The queue now uses safe messages for provider, storage and
application failures. Known provider reasons reach the user without raw responses. Unconfirmed
submissions stay failed for review, while a known provider job resumes through polling.

The local commits tell the story in order

- `27c76f6` defines safe failure messages and tests unknown codes.
- `4b35fe7` maps explicit video reasons and removes raw provider messages.
- `9f2a57d` uses those reasons in submission and prevents ambiguous resubmission.
- `9131376` sanitizes stored errors before presenting them.
- `d201528` carries safe reasons through polling of known jobs.
- `bb5edc1` separates storage and application failures at the API boundary.
- `f28457c` connects the route handlers and tests failed admission.
- `49152cd` adds structured diagnostics with bounded memory and age values.
- `ec35b11` verifies diagnostics exclude private URLs and raw errors.
- `c93dcc4` samples active work and records processor recovery failures.
- `7ec4809` records safe submission and polling failures.
- `0abfa10` checks recovery and connects route failure logging.
- `5458d02` verifies expired leases resume known jobs and hold unconfirmed submissions.
- `59bb029` documents how to inspect Render logs, memory and restart evidence.

### Verification and limits

`pnpm test` passed 96 files and 297 tests. `pnpm typecheck` and `pnpm build` passed.
An isolated PGlite runtime applied all 145 migrations and passed the queue, lease recovery
and setlist SQL tests. No production service was changed.

Samples cover claimed entries every five minutes at most. They do not report the oldest
waiting entry or provide alerts. A killed process can leave no final log. Group 3 requires
review of its proposed storage and authorization approach before implementation.
