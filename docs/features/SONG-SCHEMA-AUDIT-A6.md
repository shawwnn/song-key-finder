# Schema audit A.6 — local remediation

## A.6.1 — protected operation helper

Testing revealed an additional baseline defect. The existing admin create and update functions use an ambiguous `after_row` expression in PostgreSQL. The create path failed in the local replay with `column reference "after_row" is ambiguous`.

Added a private operation-claim helper for the replacement admin functions. It checks admin access, locks the target for updates, validates replay identity and preserves the before snapshot. Direct client execution is revoked.

Local checks replayed 29 migrations and verified private execution denial, a claim, a replay and a conflicting request. The helper is not used by public RPCs yet. The next sub-phases replace the affected functions before restricting direct writes.

All changes are local. Hosted rollout is not authorized.

## A.6.2 — admin create

Replaced the admin create function with the protected claim and an unambiguous result snapshot. The public signature is unchanged. Local replay of 30 migrations verified create, replay, one ledger record and denial for a nonadmin.

## A.6.3 — admin update

Replaced the admin update function with the protected claim and an unambiguous result. Local replay of 31 migrations verified create, update replay, delete and three ledger records. The original public signatures remain unchanged.

## A.6.4 — direct personal-save writes

Restricted direct create, update and delete to the owner. Admin reads and audited admin RPCs remain available. The 32-migration replay verified owner writes, blocked direct cross-owner admin writes, and verified audited admin create/update/delete.

## A.6.5 — planning change references

The planning insert policy now requires a supplied slot to belong to the same setlist. The 33-migration replay allowed own-slot and slotless entries and rejected a cross-setlist reference.

## A.6.6 — detail correction audit values

The detail correction RPC derives the previous key or URL from the locked slot. The 34-migration replay verified the stored previous and next values and denied a nonadmin call.

## A.6.7 — identity correction audit values

The identity correction RPC now reads the previous ID from locked records and records the actual replacement ID. Existing function grants are retained by `create or replace`. The 35-migration replay verified song and singer corrections, rejected a foreign roster entry and denied member and anonymous calls.

## A.6.8 — setlist roster validation

A database trigger verifies that assigned roster members belong to the setlist team and locks their rows during assignment. The 36-migration replay accepted a same-team member and rejected a foreign-team member. Existing inconsistent rows are not rewritten.

## A.6.9 — referenced roster moves

A trigger prevents moving a roster member to a team when existing setlists still reference the member from another team. The 37-migration replay rejected a referenced move and allowed an unreferenced move. Concurrent transactions need a full PostgreSQL test before rollout.
