# What's New bulletin

Status: Integration approach approved. Local implementation in progress.

## Purpose

Give people who visit SongKeyFinder occasionally a quick, readable summary of meaningful
features they can now use. The bulletin is read-only for users.

## First version

- Cover future new features, noticeable improvements, and removals. Skip internal refactors,
  routine maintenance, and individual commit messages.
- Developers and agents record a short, plain-language description with meaningful changes.
  After a successful production deployment, automation prepares private drafts from the
  changes. Group related changes to the same feature for that deployment.
- An admin can approve, edit, or reject each draft. Approval publishes the entry immediately.
  Pending and rejected drafts remain private. An admin can leave a draft pending.
- A later meaningful improvement can receive a new entry. Announce a removed feature when
  users previously had access, and mention a replacement when one exists.
- On Index, show the three most recent published entries, newest first, with a date, title,
  and short description. Provide a way to read older entries. Keep the existing analysis
  action available below the bulletin.

## Index design

Keep the Dark Studio theme, Space Grotesk headings, and Inter body text. Use readable,
left-aligned entries with subtle separators and the existing accent for actions. Stack the
entries on small screens. Keep draft controls in Admin, where access must be enforced.

```text
What's New
See the latest SongKeyFinder updates.

Date
Feature update title
Short description of what changed.
----------------------------------
Date
Feature update title
Short description of what changed.

View all updates
```

## Workflow and boundaries

Git history provides evidence of changes. Short descriptions identify user-facing changes
and help group related work. Agent instructions can request those descriptions, but an
automated deployment-triggered workflow should create drafts independently of an agent's
session. A push to a development branch alone does not publish anything.

The first version needs no external AI service, notifications, scheduling, or separate
readiness setting. The admin checks whether a feature is actually available before approving.
No historical backfill is planned.

## Before implementation

Confirm the deployment-success trigger, how change descriptions are recorded and consumed
without duplicates, and how drafts and published entries are stored and authorized. Review
the necessary architecture and storage changes with the product owner before implementation.
Decide the exact behavior for correcting or unpublishing an entry and retaining its history.
No deployment or infrastructure changes are authorized by this plan.

## Implementation and commit rules

- Organize work into the major groups below, then phases and small subphases.
- Each implementation subphase has at most 50 changed lines. Count additions and deletions
  across source, tests, scripts, fixtures, and migrations. Keep lines within 120 characters.
- Planning and summary documents may exceed 50 lines. Keep their lines within 120 characters.
- Split larger changes into independently reviewable subphases before committing.
- Run relevant checks and commit each completed subphase locally. Proceed automatically
  within the approved scope after each commit.
- End each major group with a separate local summary commit listing subphase commit IDs,
  their connections, verification results, and remaining risks. Continue to the next approved
  group automatically. Stop at unresolved product decisions or deployment approval gates.
- Keep unrelated workspace changes out of commits. Remote pushes and deployment need
  separate authorization.

## Major groups

| Group | Phases | Summary |
|---|---|---|
| 1 | 0, 1, 2 | Change records, storage, and protected draft submission |
| 2 | 2 | GitHub workflow and deployment verification |
| 3 | 3 | Admin review and publication controls |
| 4 | 4, 5 | Public bulletin, history, and release verification |

## Proposed implementation phases

### Phase 0 — Choose the integration

Confirm how to verify that a particular `main` commit is live on Render, where to store
bulletin entries, and how automation will authenticate. Recommend the existing Supabase
project for entries and a GitHub workflow that verifies deployment before creating drafts.
Compare this with a manual draft import, which has less setup but needs an admin each release.
Review access, credentials, operational cost, and rollback before approving the integration.

### Phase 1 — Record meaningful changes

Define a small change record with a feature name, change type, title, and short description.
Update agent instructions to add records for new features, improvements, and removals.
Acceptance requires multiple commits for one feature to be grouped without losing later updates.

### Phase 2 — Create private drafts

After verified deployment, collect new records and create one draft per feature for that
deployment. Use stable identifiers so retries cannot create duplicates. Keep credentials on
the server or in the automation secret store. Acceptance requires failed deployments to
create no drafts and repeated runs to leave existing drafts unchanged.

### Phase 3 — Add admin review

Add a bulletin section to the existing Admin area with pending drafts and Approve, Edit,
and Reject actions. Enforce admin permissions on the data layer. Approval publishes the
entry immediately. Decide and document how to correct or unpublish an approved entry.

### Phase 4 — Show updates on Index

Show the latest three published entries first, with dates, titles, and short descriptions.
Provide access to older entries and keep the existing analysis action below the bulletin.
Use Dark Studio styling, responsive layout, keyboard access, and a quiet empty state when
there are no published updates. Public readers must never receive drafts.

### Phase 5 — Verify and prepare release

Verify permissions, deployment failure and retry handling, grouping, publication, history,
and mobile layout. Review the migration and rollback procedure. Production deployment
requires separate product owner approval.
