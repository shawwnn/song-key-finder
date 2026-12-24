# Application access hosted rollout

## Status

The implementation is a local release candidate based on
`45a3c98c64804590b5b6e4a33ca71896dd0e1a94`. No hosted database or Render configuration has been
changed. Production activation remains blocked pending hosted verification and approval.

The earlier draft used a migration version already present on main. This candidate uses
`202612310001` and preserves the current setlist, song-post and bulletin implementations.

## Design

Supabase stores application grants in a private registry. A verified Google identity claims an
active email grant and binds it to the Auth user ID. Revocation blocks subsequent protected
requests and retains the Auth account. A deleted account requires an explicit admin relink.
Existing admin roles and future key-reviewer privileges remain separate.

The Express authorization layer checks the registry. While staged, the Render
`AUTH_ALLOWED_EMAILS` list remains authoritative. Once enforced, the registry is authoritative.
`REQUIRE_SUPABASE_APP_ACCESS=true` makes the server reject an absent or inactive registry.

The migration adds restrictive policies to current public RLS tables, preserving existing team
and ownership restrictions. Published bulletin reads remain public. A staged Data API hook
covers client-callable privileged RPCs that bypass RLS. The hook is not installed by the migration
and enforcement must not be activated until the hosted hook is verified.

The proposed hook changes configuration for the entire Supabase Data API. Confirm this project
is dedicated to SongKeyFinder and obtain approval for the configuration change. Preserve or
compose any existing hook. It does not cover Storage or Realtime. See
[Supabase API security](https://supabase.com/docs/guides/api/securing-your-api).
An alternative is to add explicit guards to every privileged RPC and maintain them as the API
evolves. This avoids a global hook but requires a complete function-by-function audit.

## Pipeline

### 1. Inventory

Confirm the intended Supabase project and Render service. Run
`supabase/queries/app_access_rollout_preflight.sql` in an authorized SQL session. Compare the
hosted schema, grants and function definitions to the baseline. Review all exposed schemas and
other consumers. Check the migration ledger separately if present. Earlier rollout evidence
reports a missing ledger, so do not blindly run `supabase db push` or mark migrations applied.

Keep catalog output and recovery snapshots private. Never share database URLs, OAuth tokens,
service keys or the legacy email list in chat or source control.

### 2. Rehearse and stage

Run the local validation described below. Rehearse the migration against an isolated Supabase
project, including real Google identity claims, Data API hook behavior, public bulletin reads,
team access, service-role queue operations, revocation and admin recovery. Test the current
production schema and migration history before choosing a hosted application procedure.

After approval, take a protected recovery snapshot, apply only the reviewed staging migration and
deploy the compatible application through the existing Render service. Enforcement defaults to
off. Keep the legacy Render allowlist in place. In a trusted operator environment with
`DATABASE_URL` and the exact legacy `AUTH_ALLOWED_EMAILS` securely supplied, run

```bash
node scripts/stage-app-access.mjs --stage
node scripts/stage-app-access.mjs --compare
```

The scripts report counts only. Sign in as the existing admin to link the verified identity.
Confirm an active linked admin and resolve all parity differences.

### 3. Verify the hook

After explicit approval for the project-wide configuration change, and only if no existing hook
needs preserving, the database operator can configure the Data API with

```sql
alter role authenticator set pgrst.db_pre_request = 'public.check_app_access_request';
notify pgrst, 'reload config';
```

Verify the actual hosted hook with `node scripts/verify-app-access-hook.mjs`. Supply
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and an approved test user's
`APP_ACCESS_TEST_USER_JWT` through secure environment configuration. The probe alone does not
prove authorization. Exercise approved, unapproved, revoked, anonymous and admin requests,
including direct privileged RPCs, in the rehearsal environment.

### 4. Activate and verify

Obtain explicit production activation approval. After successful hosted verification, supply
`APP_ACCESS_HOOK_VERIFIED=true` in the trusted operator environment and run
`node scripts/stage-app-access.mjs --activate`. The script checks the configured hook, exact
allowlist parity and a linked active admin. Coordinate setting
`REQUIRE_SUPABASE_APP_ACCESS=true` on Render with activation. Verify sign-in, revoked sessions,
Admin controls, setlists, public bulletins and queue operations. Monitor errors and latency.

Remove `AUTH_ALLOWED_EMAILS` from Render only after verification and the agreed rollback
window. No script deletes Auth accounts or changes Render settings.

### 5. Rollback

Reconcile registry changes with the protected legacy list first. Restore the legacy Render
configuration and disable registry enforcement in a coordinated operator session. Restore any
previous hook configuration and verify both direct Data API and Express access. Turning
enforcement off restores the earlier direct Supabase behavior, which may allow signed-in users
outside the legacy list. Prefer fixing forward if that exposure is unacceptable.

## Local evidence

PGlite 0.6.4 with simulated Auth tables and roles applied all 174 migrations. The isolated
validation checked claims, RLS, the hook function, admin restrictions, revocation and restoration.
It does not verify hosted PostgREST configuration or real Google claims. To repeat, install
PGlite in a temporary directory and point `PGLITE_MODULE_PATH` to its `dist/index.js`, then run
`node scripts/validate-app-access.mjs`.

Typecheck, build, security scan and focused access tests passed. The full Vitest suite has six
pre-existing UI failures reproduced against the unchanged baseline in Smart Fill and song
selection tests. Resolve those failures before release.
