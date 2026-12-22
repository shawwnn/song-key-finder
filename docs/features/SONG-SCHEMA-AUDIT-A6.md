# Schema audit A.6 — local remediation

## A.6.1 — protected operation helper

Testing revealed an additional baseline defect. The existing admin create and update functions use an ambiguous `after_row` expression in PostgreSQL. The create path failed in the local replay with `column reference "after_row" is ambiguous`.

Added a private operation-claim helper for the replacement admin functions. It checks admin access, locks the target for updates, validates replay identity and preserves the before snapshot. Direct client execution is revoked.

Local checks replayed 29 migrations and verified private execution denial, a claim, a replay and a conflicting request. The helper is not used by public RPCs yet. The next sub-phases replace the affected functions before restricting direct writes.

All changes are local. Hosted rollout is not authorized.
