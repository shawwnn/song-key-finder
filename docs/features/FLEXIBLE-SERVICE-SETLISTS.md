# Flexible service setlists

Admins can create a separate setlist for a service date and type. Sunday celebration is the default. The weekly page continues to open the active Sunday and offers a week browser for additional services.

## Service types

Sunday celebration, Devotional, Midweek service, Church anniversary, GIMIK anniversary, Convention, Thanksgiving, Declaration night, and Others are available. Others requires a custom label of up to 100 characters.

## Access and storage

Creation uses the authenticated Express endpoint and a server-only database function that checks the admin role and records the creation in setlist history. Additional services in the active Monday–Sunday service week can be edited by approved users. Admins can edit additional services outside that week. Sunday editing retains its existing rules.

The existing team/date uniqueness rule permits one setlist per team per date. The two migrations add service metadata and audited creation/access rules. Both were applied through the configured Supabase SQL editor on 2026-12-22. The project reported no CLI migration-history table. The server-only creation function's execution grants were verified.

## Verification

Automated tests cover service labels, the creation form, server validation, and authorization responses. Verify an admin creates and edits a real additional service and a non-admin cannot create one in the deployed app.
