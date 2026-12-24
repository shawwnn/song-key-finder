# Community Verification Data and Permission Design

Status: Phase 3 permission and confirmation rules accepted. Access migration is staged locally with enforcement disabled. Identity and retention details remain open. Hosted migration requires owner approval.

## Dependencies

The shared posts plan remains unimplemented in the inspected repository. The existing `songs` table
identifies catalog songs, and team setlist keys have their own meaning. A song ID alone cannot identify
the recording being reviewed. Resolve the song uniqueness work and the identity of individual songs
within a medley before enabling verification. Never match recordings solely by title or video ID.

Owner decision — Keep confirmations separate for different recordings of the same song, including
versions in different keys. Each recording has its own displayed key, confirmation count and reviewer
avatars. Sharing confirmations across posts requires an explicit match to the same recording or segment.
For a different YouTube link, suggest possible matches and require the poster to select the existing
recording explicitly before sharing its confirmations.

Owner decision — Treat a mashup or medley as one entry. Separate its song titles with ` & `.
Show the starting key, allow the key-change indicator, and use one confirmation group for the whole
performance. Do not require reviewers to split it into timed segments.

Owner decision — Only admins may unlink an incorrectly matched post from a recording.
Existing confirmations stay with the original recording. The unlinked post starts without approvals
and can be reviewed again after its match is corrected.

Owner decision — On account deletion, remove the reviewer's visible avatar and active approval count
immediately. Retain only an anonymous restricted audit record for 90 days, then purge it.

Owner decision — Pause reviewer privileges when the verified Google email changes. Existing
confirmations remain attached to the same user identity. An admin must verify and reapprove the
new email before the reviewer can act again.

Owner decision — An unmatched post starts with its analyzed key and zero confirmations, labeled
 Unconfirmed. If analysis found no key, show Select key instead. Do not infer approval from analysis.

## Recommended design

Extend the existing Supabase database and React application. Store verification against the stable
recording or recording segment ID approved by the identity work. The precise foreign key depends on
that decision. Keep personal saves, posted estimates and setlist performance keys independent.

| Proposed record | Purpose and constraints |
| --- | --- |
| Reviewer grant | Private normalized email invitation, bound verified user ID when claimed, granting admin, timestamps and revocation state. Limit to one active grant per identity. |
| Key suggestion | Recording ID, tonic pitch class, major or minor mode, author ID, timestamp and dismissal state. Reuse the same key and mode for a recording. Preserve the source estimate separately. |
| Active confirmation | Recording ID, suggestion ID, reviewer ID, timestamp and grant reference. Enforce one active confirmation per reviewer per recording and ensure the suggestion belongs to that recording. |
| Display decision | Recording ID, selected suggestion and optional admin override, actor and timestamp. Store the key change indicator separately from the key. |
| Audit event | Recording or grant ID, actor, action, time and relevant previous and new values. Restrict access to admins and define retention before release. |

Use 12 pitch classes and two modes. Choose consistent display spellings for enharmonic notes. A
confirmed key represents community agreement. It does not establish musical certainty.

## Permissions

- Signed-in users eligible for SongKeyFinder can read shared verification summaries and suggest keys.
  Guests cannot read them. Team membership does not limit shared posts or reviewer confirmations.
- Reviewers with an active grant can confirm, withdraw their confirmation and mark key changes. They
  cannot confirm their own correction. They can confirm an initial key when analysis returned none.
- Admins use the existing protected admin identity to manage grants, dismiss suggestions and override
  the displayed key. Check permissions in the database for every privileged operation.
- Bind an invitation to the authenticated user ID only after checking the verified Google identity
  and email on a trusted server or database path. Do not trust client metadata or accept a user ID
  supplied by the caller. Decide how changed email addresses and linked identities are handled.
- Return only display names, permitted photo URLs or a single uppercase email initial. Never return
  email addresses in confirmation lists. Review photo availability and privacy before release.

The existing app checks `AUTH_ALLOWED_EMAILS` through Express. A browser check alone does not restrict
direct Supabase access. Define and enforce the eligible-user rule at the database boundary as well
before granting access to shared data. The precise source for that rule remains a review decision.

## Access migration pipeline

The owner approved moving application access management to Supabase as part of this plan.
Supabase Auth continues to create and manage Google sign-in identities. Granting or revoking app
access is a separate operation from creating or deleting an Auth account.

1. Inventory access checks, database policies and the current Render `AUTH_ALLOWED_EMAILS` workflow.
   Define a private app access registry and an admin-only interface for granting and revoking access.
   Keep general access, admin status and Key Reviewer privileges separate.
2. Design an idempotent import of the current approved emails through a trusted operator path.
   Keep real addresses out of source control and logs. Bootstrap the existing admin safely and
   bind grants to verified Google identities when users sign in.
3. Add restrictive policies and protected operations. Enforce active app access on relevant reads
   and writes, including direct Supabase requests and Express routes. Review existing policies
   before changing them. Provide a recovery path for an accidentally revoked admin.
4. Compare the registry with the Render list in a test environment. Verify approved and denied
   users, revocation with an existing session, admin access and reviewer access. Review a rollback
   procedure and obtain approval before any hosted migration.
5. Switch the application and Express access check to the Supabase registry after parity is verified.
   Keep the Render variable available for a controlled rollback during the transition. Remove it
   from production only after the switch and rollback checks are approved.
6. Continue community verification implementation after the access migration and recording identity
   rules are approved. Reviewer grants remain separate from general app access.

Rollback restores the prior access check and compatible policies using the preserved allowlist.
Plan how to reconcile access changes made after the switch before rollback. Revoking access leaves
the Supabase Auth account intact. Account deletion requires a separate privileged process and the
approved retention policy. Existing tokens may remain valid until expiry, so protected operations
must check active access in the database.

## Write behavior

Use narrowly scoped database functions for suggestions, confirmations, withdrawals, grant management,
marking key changes, dismissals and overrides. Enable row security, revoke direct client writes and
grant only the required function permissions. Use fixed search paths and fully qualified names for
privileged functions. Check the caller and all referenced records inside each operation.

Serialize updates for a recording in a transaction. Enforce uniqueness in the database and make
retries safe. Move a reviewer’s active confirmation when they choose another suggestion. Recompute
the displayed key from active confirmations, retaining the current key on a tie. Preserve an admin
override until the admin changes or clears it. Revoked grants stop contributing immediately and a
restored grant requires fresh confirmations. Keep audit events in the same transaction.

An admin override can display a key with zero reviewer confirmations. Show Admin approved without
inventing a reviewer count. When the last confirmation is removed, return to the original analyzed
key without a checkmark, unless an admin override is active. Show no key when the analysis had none.
Dismissed suggestions immediately lose their active confirmations. Retain their history for admin review.

Deleted accounts stop contributing to confirmation counts. Remove personal details from visible history
and recalculate the displayed key. Decide the retention and anonymization rules for restricted audit
records before release. Supabase must enforce reviewer privileges using the verified Google identity.

## Alternatives and costs

| Option | Trade-off |
| --- | --- |
| Shared recording verification, recommended | Consistent counts across posts. Requires stable recording identity, transactional updates and access policies. |
| Admin-only approval | Less permission and voting logic. More work for the admin and no independent reviewer counts. |
| Verification per post | Easier to attach to existing posts. Duplicate posts split confirmations and can disagree. |

The recommended option uses the existing database and hosting. It adds storage for history, database
operations and policy maintenance. Estimate cost from actual usage and plan limits before release.
No new paid service is proposed.

## Migration and rollback

1. Approve recording identity and shared posting first. Map only explicitly matched recordings.
2. Review schema, eligibility, account deletion and retention decisions. Add tables and restrictive
   policies without changing existing saves, posts or setlists. Do not seed confirmations from estimates.
3. Validate permissions, concurrent writes, revocation, account deletion, overrides and cross-team reads
   in a local or test database. Review the migration before any hosted application.
4. Enable the UI and writes after release approval. To roll back, disable writes and hide controls.
   Preserve data under the approved retention policy. Removing tables or merging recordings requires
   a separate reviewed migration.

## Final design review

The owner has agreed to the recording matching, mashup, unlinking, account lifecycle and unmatched
post rules recorded above. Use the active Supabase application access registry for eligibility and
keep reviewer grants separate. Select the recording ID and verify the shared-post integration during
schema review. No community verification migration or production rollout is authorized by these
decisions alone.

The recommended interface remains the inline Dark Studio row in the phase review. Show up to three
avatars, the remaining count as `+N`, and the confirmation total. Provide keyboard-accessible details,
including pending suggestions, withdrawal, and key-change controls for authorized reviewers.

Before implementation, obtain owner approval of the complete schema, security and rollout plan.
Validate account deletion and anonymous audit purging, authorization, matching and concurrent writes
in a test database. Disable writes and hide the UI for rollback while preserving retained data.
