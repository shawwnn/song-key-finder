# Group F — Song Leader attribution breakout

## Status

The owner confirmed the design. Group F is implemented and verified locally. See the [Group F summary](./SONG-LEADER-GROUP-F-SUMMARY.md) for commits, results and remaining review gates.

## Agreed behavior

- A Song Leader is the optional singer assigned to one song in one week's Setlist Slot.
- Suggest the Section Leader from the team's roster. Allow editing and clearing the suggestion.
- When the Section Leader changes, update untouched suggestions only. Preserve manual selections and clears.
- A different leader does not create a Song Version or change song matching.
- Team members can edit current and upcoming setlists. Past weeks require an admin correction.
- Offer only singers from the setlist team's roster.
- Show the song title largest and the Song Leader in bold beneath it. Keep key, artist and YouTube reference optional.
- Preserve unknown historical assignments as unknown. The posting account is not evidence of an assigned singer.

## Proposed storage and safeguards

Keep attribution on `setlist_items`. Use a nullable roster-member reference and a small source field for section suggestion versus manual choice. A manual choice may be null to represent an explicit clear. Existing rows retain null attribution and source. New suggestions resolve only to a roster member of the same team; legacy section accounts without an unambiguous roster match remain blank.

Validate team membership in the database, including roster moves and setlist team changes. Preserve the existing protected save paths and catalog lock ordering. Extend correction auditing to distinguish Song Leader changes from section-leader corrections. Keep new fields off song and version identity.

The final names, constraints and RPC signatures can follow repository conventions during implementation. Review any material departure with the owner.

## F.1 — Schema and permissions

| Subphase | Deliverable | Exit check |
| --- | --- | --- |
| F.1.1 | Add nullable slot leader reference. | Existing slots remain unchanged. |
| F.1.2 | Add suggestion/manual source and consistency checks. | Manual clear and unknown legacy state remain distinguishable. |
| F.1.3 | Validate roster team on slot writes. | Cross-team references fail. |
| F.1.4 | Guard roster moves and setlist team changes. | Existing assignments cannot cross teams. |
| F.1.5 | Extend correction audit field validation. | Song Leader corrections have their own field. |
| F.1.6 | Test schema and team integrity. | Valid, invalid and legacy cases pass. |
| F.1.7 | Test authorization boundaries. | Other teams and ordinary members cannot correct past weeks. |

## F.2 — Save and edit behavior

| Subphase | Deliverable | Exit check |
| --- | --- | --- |
| F.2.1 | Resolve a section suggestion to a same-team roster member. | Missing or ambiguous identities stay blank. |
| F.2.2 | Initialize new slots with the suggested assignment. | No historical backfill occurs. |
| F.2.3 | Extend protected save to accept a manual selection or clear atomically. | Retry preserves the saved slot and does not overwrite manual choices. |
| F.2.4 | Add protected current/upcoming slot assignment edits. | Team access and date checks match existing setlist editing. |
| F.2.5 | Refresh untouched suggestions when the section assignment changes. | Manual choices and clears survive. |
| F.2.6 | Add admin correction for past slot assignments. | Previous and next values are audited. |
| F.2.7 | Cover save, retry, change and correction paths in SQL tests. | Failures roll back and unrelated versions remain unchanged. |

## F.3 — Mobile selection

| Subphase | Deliverable | Exit check |
| --- | --- | --- |
| F.3.1 | Extend setlist and roster client types and repository reads. | Missing assignments remain optional. |
| F.3.2 | Add the team-roster dropdown with a clear option. | Keyboard and mobile controls are usable. |
| F.3.3 | Track suggested versus manually edited draft values. | Section changes preserve manual choices. |
| F.3.4 | Connect selection to protected save and edit calls. | Failures preserve the draft and show an error. |
| F.3.5 | Add focused UI tests for suggestion, clear and save. | Selection never creates a Song Version. |

## F.4 — History and display

| Subphase | Deliverable | Exit check |
| --- | --- | --- |
| F.4.1 | Extend protected history reads with the slot's assigned leader. | History stays team-scoped and unknown values stay unknown. |
| F.4.2 | Update history adapters and fixtures. | Section leader and Song Leader remain distinct. |
| F.4.3 | Display bold Song Leader beneath the prominent song title. | Mobile layout keeps optional details and thumbnail readable. |
| F.4.4 | Add the admin correction control for historical slots. | Corrected assignments appear in history with an audit entry. |
| F.4.5 | Test history, missing values and responsive presentation. | Previous versions and video links remain usable. |

## F.5 — Integration and checkpoint

| Subphase | Deliverable | Exit check |
| --- | --- | --- |
| F.5.1 | Replay migrations and run all SQL regression checks in a disposable database. | Existing data and access rules remain intact. |
| F.5.2 | Run typecheck, Vitest, build and security scan. | Record actual results and warnings. |
| F.5.3 | Review mobile and keyboard flows plus the full diff. | Record any unverified device or hosted behavior. |
| F.5.4 | Add the separate Group F commit summary. | List every local hash, dependency and remaining risk. |

## Execution rules

Make one local commit per completed subphase. Keep each code change within 50 changed lines and each code line within 120 characters. Split a subphase further when needed. Keep schema additions granular and minimal. Include tests with security-sensitive changes before exposing a write path.

Use the existing React, Supabase and PostgreSQL patterns. Do not push, apply hosted migrations or deploy without separate approval. Review the Group F checkpoint with the owner before release.
