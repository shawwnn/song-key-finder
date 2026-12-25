# Admin workspace simplification

## Agreed direction

The main Admin page has four sections

- Song duplicates
- Application access
- Key reviewers
- Bulletin review

Keep the four sections available even when their lists are empty. Show an attention indicator only
when a section needs action. The indicator must name the affected section and take the admin to it.
The existing header warning currently covers duplicate concerns only. Bulletin drafts also need
review before they become public.

## Move existing tools

- Put service creation, team members, repertoire, and service corrections under Weekly Setlist.
  Keep administrative actions restricted to authorized users.
- Put Saved Songs Admin and Historical Leader Corrections on a separate Advanced tools page.
- Preserve existing records, permissions, and correction history.

## Navigation decisions

- When duplicates and bulletin drafts both need attention, the header warning opens a small list
  naming each section and linking directly to it. Keep the warning beside the hamburger menu.
- Show service management controls within Weekly Setlist to admins only.
- Add an Advanced tools link at the bottom of Admin. Its page contains Saved Songs Admin and
  Historical Leader Corrections.

Weekly Setlist hosts the admin service creation and team tools. Existing setlist editing and
history remain available there.

## Status

The product owner approved the design direction and navigation decisions. The implementation
is prepared on the feature branch. Production rollout remains a separate step.
