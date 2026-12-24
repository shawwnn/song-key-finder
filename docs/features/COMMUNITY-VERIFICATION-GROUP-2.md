# Group 2 — Protected operations

Implemented key normalization, verified Google reviewer grants, transactional voting, matching,
unmatching, overrides, moderation, privacy-limited reads and account deletion handling.

The commits below connect the foundation to authenticated operations.

- 2da2368 feat: normalize enharmonic community keys
- 8638d2a feat: verify reviewer identities through Google
- 5492e79 feat: enforce active reviewer identity checks
- 6345a0c feat: add restricted audit logging
- efee15e feat: recalculate approved keys transactionally
- 01f5c81 feat: initialize independent recording identities lazily
- 1e98b84 feat: allow eligible users to suggest keys
- 5166699 feat: add protected reviewer confirmations
- 0f92c30 feat: support withdrawing confirmations
- 96c7629 feat: record reviewer key-change indicators
- 8d324c9 feat: support persistent admin key overrides
- cd74f62 feat: require explicit owner matching for recordings
- 04f418c feat: allow admins to unlink without moving approvals
- 015397e feat: guard sources attached to reviewed recordings
- d32fc3e fix: disambiguate suggestion key variables
- 466cea9 fix: confirm original estimates and lock reviewer grants
- 749d811 fix: distinguish clearing an override from approving the original
- 525ef6e feat: claim reviewer invitations with verified identities
- 8efcde9 feat: manage reviewer privileges through admin authorization
- 59cb723 feat: expose reviewer grants to admins only
- 0f60400 feat: expose privacy-limited reviewer avatars
- 09f7edc feat: summarize recording confirmations without exposing emails
- 893406f feat: expose bounded verification summaries
- bce1f7a test: extend local auth fixtures for verified Google identities
- 3a9e83c fix: disambiguate verified invitation claims
- 921900c fix: use explicit invitation email variables
- 203dc9f test: add deterministic community verification fixtures
- b02ec50 feat: allow admins to dismiss key suggestions
- 1831203 feat: recalculate keys when reviewer confirmations are deleted
- 6755a56 feat: timestamp anonymized reviewer audit records
- 323548d feat: expose restricted verification history to admins
- b59c4e6 test: verify key voting, ties and private avatars
- 367eb75 fix: qualify original suggestion identity
- c856a27 feat: provide restricted audit retention cleanup
- 98ce041 test: verify reviewer restrictions and revocation
- db91d82 test: verify explicit matching and admin unlinking
- 7626575 test: mirror Supabase identity deletion cascades
- 2b80dc2 test: verify email changes and account deletion
- 944efbf fix: leave unlinked posts independent until reviewed
- 79e6eb0 test: assert unlinked posts have no recording association
- 6b34acd fix: remove audit details on account anonymization
- f482121 test: include community checks in PostgreSQL suite

## Verification

All migrations applied to an isolated PostgreSQL WASM fixture. Behavioral checks passed for
ties, duplicate keys, self-confirmation, overrides, revocation, explicit matching, unlinking,
email changes and account deletion. The Docker PostgreSQL suite includes the same checks, but
Docker was unavailable in this environment. Run it against the full migration chain before release.

## Remaining risks

The restricted purge function removes anonymous audit rows after 90 days. A production retention
schedule still needs an approved operational owner. The UI and full integration checks follow.
No hosted migration was applied.
