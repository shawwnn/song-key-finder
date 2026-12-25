# What's New setup

## Local development

Apply the three bulletin migrations in order to a development Supabase project. Use its
browser settings in `.env.local`. Set `SUPABASE_SERVICE_ROLE_KEY` and a random
`BULLETIN_INGEST_TOKEN` on the Express server only. Use at least 32 characters for the token.
An admin can review drafts on the existing Admin page.

Create a JSON record in `bulletin/changes/` using the example in its README. To test the
submission locally, send the record and a 40 character commit ID to `/api/bulletin/ingest`
with the token as a Bearer credential. Publishing requires an authenticated admin.

## Production setup

Before enabling the workflow, review and apply the migrations to the intended Supabase project.
Configure the existing Render service with `BULLETIN_INGEST_TOKEN` and its server database key.
Generate a fresh token, for example with `openssl rand -hex 32`.

Set these GitHub repository secrets

- `RENDER_API_KEY` with read access to deployment information for the workspace
- `BULLETIN_INGEST_TOKEN` with the same value as the Render server secret

Set these GitHub repository variables

- `RENDER_SERVICE_ID` with the ID of the SongKeyFinder Render service
- `BULLETIN_INGEST_URL` with the HTTPS URL ending in `/api/bulletin/ingest`

The workflow runs on pushes to `main`. It checks the matching commit on Render and submits
records only when that deployment is live. A failed or superseded deployment creates no drafts.
Run the workflow manually on `main` to retry the current live commit after a configuration fix.
It scans all records and skips IDs already stored, including rejected or published entries.

GitHub Actions uses your account's included minutes where applicable. Check usage in GitHub
before increasing workflow frequency. Keep credentials in the secret settings and never commit them.
Production configuration and rollout require the owner's approval.
