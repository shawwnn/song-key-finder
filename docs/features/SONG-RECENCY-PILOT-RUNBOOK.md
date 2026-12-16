# Song Recency Pilot Runbook

This runbook verifies one real weekly setlist without automating Messenger or changing hosted Supabase.

## Local preparation status

- [x] Weekly setlist records, corrections, personal recency, and official repertoire exist locally.
- [x] Team-wide recency is available on `/song-recency` as an oldest-first official repertoire bulletin.
- [x] Local typecheck, production build, and 112-test suite pass.
- [ ] Apply the team recency migration to hosted Supabase.
- [ ] Complete the real Wednesday-to-Sunday cycle.

The unchecked items require either hosted rollout approval or real people, songs, and service results. Do not replace
them with invented fixture data when recording the final gate result.

## Before Wednesday

- Shawn signs in and confirms the admin access banner is clear.
- Rara and Ronald sign in once with their approved Google accounts.
- Shawn opens **Weekly Setlist → Manage roster** and links each person by approved email.
- Confirm each linked songleader can see only their own history at `/song-recency`.

## Wednesday setlist cycle

- Record one Praise leader and one Worship leader.
- Enter four slots: two Praise followed by two Worship.
- Enter songs as approvals arrive; leave an open slot when a pick is not ready.
- Leave one key pending and one YouTube link empty to verify visible incomplete states.
- Copy the full list and paste it manually into Messenger.
- Keep the original approved lineup as the baseline.

## After Sunday

- Shawn records any actual song or singer change with an optional note.
- Confirm the correction history preserves the original value and the new value.
- Confirm the affected song appears under the actual leader’s recency.
- Confirm future dates and open slots do not appear in recency.

## Pilot is complete when

- [ ] Both linked leaders can access only their own history.
- [ ] The four-slot list is readable and copyable in service order.
- [ ] Missing keys, links, songs, and assignments are visibly distinct.
- [ ] Messenger remains a manual handoff.
- [ ] A Sunday correction is traceable without deleting the original plan.
- [ ] The Markdown gate record contains the observed result and any follow-up phase.

Any code fix discovered during this run becomes a new sub-phase capped at 50 changed lines and receives its own
local commit before the next fix begins.
