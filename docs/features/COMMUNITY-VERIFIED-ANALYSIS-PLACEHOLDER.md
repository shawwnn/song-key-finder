# Community-Verified Song Analysis

Status: Phase 2 preview direction accepted. Phase 3A access migration is staged locally. Community verification implementation awaits recording identity decisions and owner approval.

## Agreed experience

- All signed-in users can view posted analyses across teams. Existing personal saves stay private until their owners publish them. The [Shared Song Posts plan](./SHARED-SONG-POSTS-PLAN.md) calls for automatic publication of completed signed-in analyses once titled. Guests must consent after sign-in.
- Show the approved key inline on every posted song. Show up to three circular profile photos, `+N` for additional people, and the confirmation count with a checkmark. Use the uppercase first letter of the email when no photo is available. Tapping the avatars opens names and photos or initials. Keep email addresses private.
- Use one note dropdown with all 12 pitch classes and a Minor checkbox. Major is the default. Preserve an existing minor result when opening the control. Show pending alternatives in the dropdown. Use Select key when analysis returns no key.
- Any signed-in user may suggest a correction. Show the old and proposed keys before saving the suggestion. Designated reviewers and admins can confirm. The admin assigns reviewer privileges by Google account email. No reviewer title appears beside an avatar.
- The first authorized confirmation adds a checkmark. Each reviewer has one active confirmation per recording. Selecting another key moves that confirmation. Reviewers may withdraw it. An empty count removes the checkmark.
- Reviewers cannot confirm their own corrections. A reviewer may select and confirm an initial key when the analysis returned none. Admins can approve immediately.
- Display the key with the most confirmations. Keep the current approved key on a tie. An admin can override the choice until they change it again. Show Admin approved for an override.
- Removing reviewer privileges removes their confirmations from active counts and preserves history. Restoring privileges requires fresh confirmations. Admins can dismiss suggestions and view past keys, suggesters and confirmers.
- For a song that changes key, use the starting key and let reviewers mark Key changes during song. Begin without correction notifications.
- Share confirmations across posts for the same recording once identity is settled. Different recordings have independent keys and confirmations. Keep the approved key visible while a correction awaits confirmation. Deleting one post preserves confirmations while other posts reference the recording.

## Proposed architecture

Wait for the song uniqueness work to establish stable song and recording identities. Then attach key suggestions and confirmations to the recording identity, independently of individual posts and team setlist keys. Store reviewer grants and an audit history in Supabase. Enforce access and unique active confirmations in the database. Match grants to verified Google identities and bind them to user IDs on sign-in. Keep privileged operations and email addresses out of public reads.

The existing Supabase and React application can support this design. It requires new tables, access policies and tests. Database writes and history add some storage and maintenance cost. Estimate usage before rollout.

An alternative is admin-only approval. It reduces reviewer permissions and voting logic but concentrates work on the admin. Another option is a separate confirmation per post. It is simpler to attach but splits agreement across duplicates.

## Rollout and reversibility

1. Settle recording identity and the treatment of multiple songs in one video before attaching confirmations.
2. Review the schema, permissions, account lifecycle and migration plan with the owner. Add restrictive tables without changing existing saves or setlist keys.
3. Validate cross-team reads, reviewer authorization, duplicate and concurrent confirmations, revocation, overrides and privacy in a test environment.
4. Release the inline controls after approval. Disable writes and hide the controls to roll back. Retain the audit history under the agreed retention policy. Do not infer recording matches from titles alone.

The identity mapping, data retention policy and implementation approval remain open. No database migration or application implementation is approved by this note.

## Phase review

### Phase 1 — Recording identity

Review the outcome of the song uniqueness work. Define how to identify the same recording across posts and how to handle medleys, alternate versions and unmatched posts. Exit when the owner approves the identity rules and examples.

### Phase 2 — UI and interaction review

Review the inline song row in Dark Studio at desktop and mobile sizes. Include the key control, Minor checkbox, avatar stack, overflow count, confirmation details, pending corrections and missing key state. Review keyboard access, focus, screen reader labels and long titles. Exit when the owner approves the wireframes and interaction states.

A development preview is available at `/community-verification-preview` when running `pnpm dev`. It uses fictional profiles and local sample state. The preview does not publish changes or connect to Supabase. Review the interactions and responsive layout before approving this phase.

Use the existing theme tokens. Their approximate colors are background `#0b0c0f`, card `#111318`, text `#eff1f5`, primary `#808efa`, muted text `#969eb0` and border `#272c34`. Use Space Grotesk for headings and Inter for controls and body text. The key and confirmation count carry the emphasis.

Desktop proposal

```text
Goodness of God       [G ▾] Major □ Minor     ◉ ◉ ◉ +5  ✓ 8
Bethel Music
```

Mobile proposal

```text
Goodness of God
Bethel Music
[G ▾] Major □ Minor
◉ ◉ ◉ +5  ✓ 8
```

Use the same controls and reading order at both sizes. Show the selected mode in the control. Only reviewers and admins see Confirm key. For other users, show Suggest correction. Review unconfirmed, missing key, pending correction and admin override states before implementation.

### Phase 3 — Data and permission design

Review the proposed tables, reviewer grants, identity binding, active confirmations, override history and account deletion policy. Define database permissions and migration and rollback steps. Exit with owner approval of the schema and security plan before applying migrations.

See the [Phase 3 data and permission design](./COMMUNITY-VERIFICATION-DATA-DESIGN.md) for the recommended schema, alternatives, risks and open decisions.

### Phase 3A — Move app access to Supabase

The owner approved adding this migration to the pipeline. Import and verify the existing Render
allowlist, add protected access management and enforce active access in Supabase. Switch Express to
the registry after parity checks. Retain the Render variable for rollback until the production
switch is approved and verified. Supabase Auth accounts and reviewer privileges remain separate.
See the [access migration pipeline](./COMMUNITY-VERIFICATION-DATA-DESIGN.md#access-migration-pipeline).
The [access migration runbook](./APP-ACCESS-MIGRATION-RUNBOOK.md) covers staging, comparison,
activation and rollback. Isolated PostgreSQL checks passed. Enforcement starts disabled and hosted
verification and production approval remain pending.

### Phase 4 — Implementation and validation

After access migration and recording identity approval, implement the approved verification database changes and inline controls in the existing application. Verify authorization, duplicate confirmations, concurrent changes, revocation, corrections, overrides and cross-team reads. Verify the responsive UI and accessibility states. Exit when the agreed checks pass and evidence is recorded.

### Phase 5 — Release review

Review migration readiness, operational cost, rollback steps and remaining risks. Obtain approval before any hosted migration or production release. After release, check error rates and confirm the displayed counts match stored confirmations.
