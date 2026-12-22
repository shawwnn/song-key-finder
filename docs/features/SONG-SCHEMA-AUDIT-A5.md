# Schema audit A.5 — remediation review

The owner requested completion of the A group with separate local commits. This authorizes local review and remediation work. Hosted migrations and deployment remain outside scope.

## Local remediation order

1. Restrict direct personal-save mutations to the owner. Keep admin reads and the existing audited admin RPCs. The [admin access specification](./ADMIN-SAVED-SONG-ACCESS-PRD.md) requires the approved path for another user's saves.
2. Restrict planning log inserts so a referenced slot belongs to the same setlist. Keep optional slot references valid.
3. Make admin correction functions derive the previous and next audit values from the actual change. Preserve their signatures for existing clients.
4. Protect roster team consistency when a member is moved or assigned. Review existing references before adding a constraint or trigger.

## Deferred changes

- Restricting direct setlist and song writes requires a working authorized replacement and a client migration. The uniqueness phase already plans that operation. Keep the exposure open until the replacement is tested and direct writes are revoked.
- Do not enforce unique service dates. The separate flexible-service work supports multiple services on a date.
- Do not add a unique roster account constraint or change global catalog visibility until the intended rules are confirmed.
- Do not merge existing songs or rewrite historical audit records automatically.

## Rollback

Each local fix is an additive migration. Revert its application by applying a reviewed inverse migration that restores the prior policy or function definition. Test both the approved RPC and ordinary owner workflows before accepting a change. Hosted rollout needs its own review and backup plan.

## Acceptance

Replay the migrations in a disposable database and test allowed and denied roles, audit values, and existing RPC compatibility. Keep each implementation sub-phase within 50 changed code lines and 120 characters per line. Record a local commit per completed sub-phase.
