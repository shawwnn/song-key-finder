# Admin Saved-Song Access — PRD and phased implementation plan

Status: Phases 1–3 are implemented on `feature/admin-saved-song-access`; hosted migrations are applied and identity
verification remains.

This feature gives explicitly designated administrators controlled access to saved-song records owned by other
users. It does not change the owner of a saved song, expose a Supabase secret to the browser, or silently save an
admin edit without a durable operation identity.

## Problem

The current `saved_songs` table has owner-only RLS. That is correct for normal users, but it gives the product no
support or moderation path when an administrator must correct, remove, or create a saved-song record on behalf of a
user.

## Goals

- Let an explicitly designated admin read and write saved songs for any user.
- Keep normal users restricted to their own rows.
- Keep `saved_songs.user_id` immutable during ordinary admin edits.
- Reuse the current Supabase Auth, repository validation, React Query, and Express auth patterns.
- Make repeated admin requests safe through a persistent operation ID and request fingerprint.
- Deduplicate list and mutation results by the saved-song primary key and operation ID.
- Provide a clear admin-only UI with owner context and destructive-action confirmation.
- Preserve anonymous analysis and the existing personal Saved Songs experience.
- Keep notifications out of scope; this feature sends no email.
- Keep the audit history minimal: actor, action, song, old value, new value, and timestamp.

## Non-goals

- No user impersonation or session switching.
- No owner transfer workflow in this feature.
- No bulk deletion or bulk rewrite without a separately approved operation.
- No service-role or secret key in the browser.
- No change to YouTube processing, analysis, authentication provider, or deployment host.
- No automatic account deletion or saved-song retention change.

## Recommended architecture

Use a protected `saved_song_admins` table and a database-owned `private.is_saved_song_admin()` helper. The helper is
used by RLS policies and privileged RPCs. The browser may learn whether the current session is an admin for navigation,
but the database remains the authorization boundary.

The existing owner policies remain valid for normal users. Admin policies add the admin condition without removing the
owner condition. The existing `idempotency_key` continues to deduplicate creates. Admin updates and deletes use a new
operation ID recorded in `admin_saved_song_operations`.

## Phases

### Phase 0 — Product and security approval

Define the exact admin actions: read all, create on behalf, update, and delete. Confirm whether any future owner
transfer is required; it is excluded here. Name the initial admin account outside the repository and confirm the
rollback owner for the migration.

Exit criteria: written approval, named admin bootstrap procedure, and a decision on whether audit rows must retain
before/after JSON for the release.

### Phase 1 — Database authorization foundation

Add the admin table, `updated_at`, owner-immutability trigger, operation ledger, admin helper, and RLS policies. The
ledger uses a unique `operation_id` and a request fingerprint. Reusing an operation ID with a different fingerprint is
a conflict, not a second mutation.

Exit criteria: migration review, catalog inspection, and anonymous/user/admin RLS tests. The migrations are applied
through the hosted Supabase SQL Editor, and the catalog check confirms the expected tables and functions exist.

### Phase 2 — Reusable privileged data path

Add typed admin repository functions backed by narrow RPCs or a server route. Reuse `verifyRequestUser`, the existing
saved-song validation schema, and the existing `SavedSongRow` mapper. The selected path must pass the caller's bearer
token through authentication, but must not expose a secret key to React.

Local status: typed repository wrappers, request fingerprints, operation-ID reuse, and duplicate-row tests are
implemented. Hosted RPC replay and conflict tests remain required.

Exit criteria: idempotent update/delete tests, same-operation replay tests, conflicting-operation tests, and duplicate
row tests. A retry returns the original result; it does not create another row or audit event.

### Phase 3 — Admin UI

Add a separate `/admin/saved-songs` route. Show an admin badge, owner name and email, title, artist, key, mode,
timestamps, and explicit edit/delete actions. Database identifiers remain internal and are not shown in the UI. Add
search, user filtering, pagination, loading, empty, forbidden, stale-session, and failure states. Reuse `Button`,
`Input`, `AlertDialog`, existing feedback, and the saved-song form validation.

Local status: separate route, admin-only navigation, readable owner identity, create-on-behalf, edit, delete
confirmation, search, filtering, pagination, and failure states are implemented. Browser QA remains required.

Exit criteria: no admin link or data is visible to a normal user, every mutation identifies the affected owner, and
mobile/keyboard/accessibility checks pass.

### Phase 4 — Audit and release verification

Review minimal audit retention, rate limits, error codes, backups, rollback, and Render runtime configuration. Verify
three identities: anonymous, normal user, and admin. Test an admin retry after a simulated network timeout and confirm
deduplication. Do not add email notifications. Deploy only after separate product-owner approval.

Exit criteria: `pnpm typecheck`, `pnpm test`, `pnpm build`, migration evidence, manual browser evidence, and release
approval are recorded.

## Idempotency and deduplication contract

Every admin mutation receives a client-generated UUID called `operation_id`. The operation row stores the admin actor,
target row, action, request fingerprint, and before/after snapshots. The unique operation ID makes a retry return the
existing outcome. A different request with the same operation ID is rejected as `ADMIN_OPERATION_CONFLICT`.

Creates continue to use the existing unique `saved_songs.idempotency_key`. Lists are deduplicated by `saved_songs.id`
before rendering, and mutations never append optimistic duplicates; they invalidate the affected query after success.

## Audit and notification scope

There is no email or notification system in this feature. Each admin create, update, or delete records only the
minimum useful history: the admin actor, action, affected saved-song and owner, old value, new value, and timestamp.
The internal operation ID and request fingerprint remain for idempotency and conflict detection, but are not an
additional user-facing history feature. A future audit screen is out of scope for this release.

## Acceptance criteria

- A normal user can still read and mutate only their own saved songs.
- An admin can read, update, and delete another user's saved song only through the approved admin path.
- Admin edits cannot change `user_id`.
- Anonymous requests cannot read or mutate admin tables, operation rows, or saved songs.
- A repeated operation ID produces one data mutation and one operation record.
- A reused operation ID with different data fails safely without changing the row.
- A duplicate list payload produces one rendered row per saved-song ID.
- Errors expose stable codes and do not expose secrets, tokens, SQL, or internal paths.
- Existing personal Saved Songs and Analyze → Save behavior remain unchanged.

## Rollback

Disable the admin route and remove the admin UI first. Keep existing user data and owner-only policies. Revoke admin
rows or set `revoked_at`; do not drop `saved_songs`. Any migration rollback must preserve saved-song rows and the
operation ledger needed for investigation.
