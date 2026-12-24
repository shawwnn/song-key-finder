# What's New integration review

Status: GitHub Actions integration approved for local implementation.

## Recommended approach

Use the existing Supabase project for drafts and published entries. Add a GitHub Actions workflow
on pushes to `main` that checks Render for the matching live commit before creating drafts.
Keep the current Render deployment process in place. The workflow reads change records from Git
and combines records for the same feature in the deployed range.

Render's deploy API returns commit IDs and status. Its documented `live` status can be checked
for the target commit. A push alone is insufficient because deployment may fail.

## Access and reliability

- Use a Render key with read access to deploy information. Store it as a workflow secret.
- Send drafts through a narrowly scoped Express ingestion route authenticated with a separate
  secret. Validate payloads, limit request size and rate, and avoid logging secrets.
- Keep database credentials on the server. Use database permissions to expose only published
  entries to readers and allow only admins to review drafts.
- Store stable record IDs and a deployment reference to prevent duplicate drafts on retries.
  Track the last processed deployment so skipped pushes can be included in the next range.
- Bound the wait for deployment. Surface failures in the workflow and allow a safe rerun.
  Handle rollbacks and nonancestor commits through manual reconciliation.

## Alternative

Create drafts manually in Admin. This avoids workflow credentials and deployment polling,
but requires an admin to write each update. A Render webhook could also trigger drafting,
with additional setup for signature verification and duplicate deliveries.

The recommended approach adds workflow maintenance and a server route. Existing service quotas
and workflow usage need review before activation. It can be disabled by removing the workflow;
published entries can remain readable while drafting is paused.

## Decisions before production rollout

The owner selected GitHub Actions for local implementation. Configure the credentials and apply
the migrations before rollout. The workflow starts with records present in Git and never imports
old commits. Admins can edit, unpublish, or republish an entry.

## References

- https://api-docs.render.com/reference/list-deploys
- https://api-docs.render.com/reference/retrieve-deploy
- https://render.com/docs/api
- https://render.com/docs/webhooks
