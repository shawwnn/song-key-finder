# Track Song Recency and Plan Your Repertoire

Discussion draft based on `origin/main` at `d727aa0`.

## Revised product plan: one simple weekly entry

The user-facing workflow is being simplified around one question: **what are we singing this week?** The app should
save one real weekly setlist in Supabase and reveal details only when they are useful.

### The progression the user sees

1. **Start a week** — create or open the setlist for the service date. The app supplies the date by default.
2. **Choose leaders** — choose a Praise leader and a Worship leader, or leave either section open.
3. **Add songs** — enter the approved songs in the four available slots. Song title is the only required song field.
4. **Add details, if known** — optionally add the playing key and a YouTube reference for each song.
5. **Copy the setlist** — copy the finished list to Messenger. Messenger remains the manual communication channel.
6. **After Sunday, if needed** — an admin records what actually changed. This is a separate correction action, not part
   of normal weekly planning.

The normal page must not show roster management, repertoire management, correction history, stable IDs, or other
administrative fields. Those belong in a separate admin/setup area. Song Recency is primarily read-only: it shows team
history and personal history; only an admin needs a singer selector.

### What is saved for each week

- One `setlists` record: team, service date, and the two section leaders.
- Up to four `setlist_items`: section, slot, song, optional key, and optional YouTube reference.
- Optional `setlist_changes`: the original value, the correction, who made it, and an optional note.

The local sample week is only a signed-out/demo fallback. An authenticated user must create or open a real Supabase
week entry before planning. The app should never make a sample look like saved production data.

### Revised implementation order

| Phase | User outcome | Completion check |
| --- | --- | --- |
| W1. Start a week | A user can create or open the current week in Supabase. | Reloading shows the same saved week; no sample is used for authenticated planning. |
| W2. Progressive planning | Leaders and songs appear in separate, short steps. | The first screen does not show key, link, correction, roster, or repertoire fields. |
| W3. Optional details | Key and YouTube reference can be added after a song exists. | Skipping either detail still produces a valid setlist. |
| W4. Copy and handoff | The saved week becomes a Messenger-ready message. | Copy includes the service date, both leaders and entered songs in Praise-then-Worship order, with pending labels for missing information. |
| W5. Sunday correction | Admin can record actual song or singer changes later. | Original plan remains visible and corrected history is auditable. |
| W6. Recency | The team can choose songs using past performance history. | Recency is read-only, oldest-first, and excludes future weeks. |

### Revised acceptance criteria

- A user can complete a basic week by entering only leaders and song titles.
- Key and YouTube link are optional and are not shown as required fields.
- Each week is a distinct Supabase entry identified by its service date and team.
- Returning to the app loads the saved week rather than resetting to a sample.
- Admin/setup actions are hidden from the normal planning flow.
- Recency helps choose songs but does not require data entry.

This revised sequence supersedes the earlier “show all planning and admin controls together” direction while retaining
the existing setlist, correction, repertoire, roster, and recency data model.

## Current implementation status

As of 2026-12-12, the whole feature is not complete. We are in Milestone 1, **Record weekly setlists**, and have
completed the local setlist foundation and admin correction action on branch `docs/song-recency-schema`.

### Done locally

- Option A responsive Praise and Worship cards with two slots per section.
- Sample entry, pending-key, optional YouTube link, ordering, and Messenger copy flows.
- Local `songs`, `setlists`, `setlist_items`, and team-access migrations, verified with temporary PGlite tests.
- A saved-setlist read mapper that displays songs, keys, links, and open slots in the cards.
- An authenticated approved-song title save path and team-member write policies, verified in temporary PGlite.
- Exact-title saves reuse an existing catalog song ID instead of creating a duplicate row.
- Correction-history storage and a typed writer for planning or post-service changes, including before/after values.
- Admin-only correction permission using the existing approved admin identity, with planning changes still available to team members.
- Admin-only correction form for saved weeks with field, previous value, new value, and optional note.
- Admin correction RPC applies a key or YouTube-link correction to an exact saved slot and records its history atomically.
- Identity correction RPC applies a replacement song or section leader by stable ID and records its history atomically.
- Repository loaders expose shared song titles and named team members for correction choices.
- Repository wrapper exposes the admin identity-correction action with stable replacement IDs.
- Admin correction form offers readable song and singer choices and submits stable replacement IDs.
- Saved weeks refresh after correction and show recorded original-lineup history.
- Saved-setlist reads show roster display names, with a legacy fallback for older auth-only rows.
- Identity corrections accept same-team roster IDs while retaining legacy auth-user corrections.
- Singer correction choices now come from the roster table, so account-less Rara and Kiro can be selected.
- Shawn-only roster save action can create names without accounts and link an account later; direct table writes remain unavailable.
- Saved-setlist reads expose the internal team context and a repository wrapper for the admin roster save action.
- Shawn-only roster form can add a new named member or rename an existing one without exposing UUIDs.
- Local pilot verification covers Myra and Maizel as linked identities and Rara and Kiro as account-less identities.
- Admin recency read model returns each song’s latest past service date and performance count, excluding future dates.
- Typed repository wrapper maps the recency read model into UI-safe song, date, and count fields.
- Read-only recency bulletin shows each saved-week leader’s latest performed date and count.
- Oldest-first recency view orders recorded songs by longest gap and keeps the no-history state visible.
- Team repertoire migration stores one team/song membership with team-scoped reads; client writes remain unavailable.
- Team repertoire read wrapper maps official memberships into UI-safe song IDs and titles.
- Saved-week recency merges official repertoire with personal history and labels never-performed songs as “No history.”
- Admin-only repertoire RPC adds or removes team memberships by stable IDs; non-admin writes remain denied.
- Typed admin repertoire wrapper sends stable IDs and add/remove intent to the protected RPC.
- Admin-only repertoire form lets Shawn add or remove catalog songs from the official team repertoire.
- Standalone `/song-recency` page lets Shawn select a roster singer and review longest-gap history.
- Linked songleaders can view only their own history; admins can view any singer, while account-less members remain admin-only.
- Admin roster form accepts an optional approved account email; the protected database function resolves the real Auth ID.
- Admin-only leader assignment panel lets Shawn assign Praise and Worship leaders by roster name, including open slots.
- Local team-wide recency read model, repository wrapper, and oldest-first card now use the official team repertoire;
  migration `202612130001` is now applied to hosted Supabase and its authenticated function access was verified.
- Local access allowlist now includes Rafonzel (“Rara”) at `varafonzel@gmail.com` and Ronald (“Kiro”) at
  `ronaldtardaguila@gmail.com`; the runtime allowlist remains the operational source of truth.
- Key and YouTube-link persistence for existing saved setlist items.
- Local typecheck, focused Vitest checks, formatting checks, and line-budget checks.
- Hosted Supabase now contains the ordered setlist schema and functions through migration `202612120013`, plus an
  empty `2026-12-20` pilot setlist and four-name roster; no songs or performance rows were inserted.

### Still missing

- Real account linking for Rara/Kiro, Pastora workflow, Sunday backup recording, and notifications remain;
  the hosted pilot seed has no songs, assignments, or performance history.
- Final write permissions: song leaders’ submissions, Shawn’s correction action, and later Pastora access.
- Proper team-member display names; the current read gate uses “Assigned leader” when only an auth ID is available.
- Milestone 2: validate linked songleader self-scope and complete the first real weekly pilot.
- Team-wide recency is locally implemented, but its real-data acceptance and hosted rollout remain pending.
- Later scope: Pastora assignment tools, reminders, email notifications, and hosted rollout approval.

**Next gate:** have Rara and Ronald sign in once, link their roster rows by approved email, and verify self-scope.
Keep each phase under 50 changed code lines and
do not apply additional hosted migrations without separate approval.

## Remaining problems and phase map

This is the single planning list for the remaining work. Messenger remains manual by design. Each implementation phase
must stay within 50 changed code lines and 120-character lines, pass local checks, receive a local commit, and update
this record.

## Priority deliverables

### Priority 1 — Complete one real weekly pilot

**Priority:** highest. This is the next required deliverable for the current feature.

**Purpose:** prove that the setlist, Messenger handoff, Sunday correction, and personal recency work with real data.

**Done when:** one Wednesday-to-Sunday cycle is completed without losing the approved lineup or correction history.

**Current state:** hosted seed and assignment smoke test are complete; actual approved songs and service results are still
pending.

### Priority 2 — Team-wide recency across all singers

**Priority:** important follow-up, but not the immediate deliverable.

**Purpose:** show when the whole team last performed each official song, regardless of singer, so forgotten songs can
resurface across the team.

**Dependency:** complete the real pilot first and confirm the song identity rules for translations, covers, medleys, and
alternate versions.

**Done when:** Shawn can view an oldest-first team repertoire list without confusing personal saves with official songs.

**Decision:** do not build this next. Build it after the pilot exposes any real data or identity problems.

## Phase breakout for the two priority deliverables

These phases are the return path for this feature. Finish Priority 1 first, record what was learned, then use those
results to scope Priority 2. Each implementation phase remains under 50 changed code lines, uses 120-character lines,
passes its relevant local checks, and receives a local commit.

### Priority 1 phases — complete one real weekly pilot

| Phase | Scope | Done when |
| --- | --- | --- |
| P1.1 | Access and account linking | Roster names and available accounts match. |
| P1.2 | Open the week; four slots; two leaders. | Date and assignments are auditable. |
| P1.3 | Record approved songs, pending keys, missing links, and open slots. | Show only known information. |
| P1.4 | Copy the setlist and compare it with the Messenger post. | The manual handoff is complete. |
| P1.5 | Record Sunday song or singer changes and an optional note. | The original and correction remain visible. |
| P1.6 | Compare personal recency with the service result. | Credit the correct singer and date; record issues here. |

**Priority 1 exit gate:** one Wednesday-to-Sunday cycle is complete, the original approved lineup is preserved, any
Sunday changes are traceable, and personal recency reflects the recorded outcome. No Pastora app access or email is
required to pass this pilot.

**Phase status:** P1.1 and P1.2 have local technical paths. P1.3 through P1.6 require the real weekly cycle.

### Priority 2 phases — add team-wide recency

**P2.1 identity rule:** the stable `songs.id` is the team-wide identity. Exact-title reuse can find an existing catalog
row, but translations, covers, medleys, and alternate versions remain separate until Shawn intentionally assigns them
the same catalog identity. No fuzzy title matching is used.

| Phase | Scope | Done when |
| --- | --- | --- |
| P2.1 | Define rules for translations, covers, medleys, and versions. | Shawn approves song identity grouping. |
| P2.2 | Confirm official repertoire through Shawn’s admin path. | Official songs stay separate from personal saves. |
| P2.3 | Aggregate history by song and service date. | Every song has a date and count; future slots are excluded. |
| P2.4 | Add an oldest-first team list, including no-history songs. | Shawn can find forgotten songs across singers. |
| P2.5 | Compare personal and team results using pilot data. | Neither view double-counts or mixes identities. |
| P2.6 | Review access, hosted changes, and findings. | Owner approves real use or a correction phase. |

**Priority 2 exit gate:** Shawn can view the official team repertoire oldest-first, understand why each date exists, and
trust that personal saves, future plans, open slots, and different singers are not being mixed incorrectly.

**Phase status:** P2.1 through P2.4 are implemented and locally tested. P2.5 needs real pilot data, and P2.6 needs
hosted rollout approval.

### Return checkpoint

After P1.6, return to this section and record the real pilot result before starting P2.1. If the pilot reveals a data,
identity, or workflow problem, add a sub-phase here and resolve it before expanding to team-wide recency.

### Main topic 1 — Pilot account readiness

**Problem:** the self-scope works for linked songleaders, but Rara and Kiro do not yet have real accounts.

**Phases:**

1. Receive real Auth account IDs; do not create dummy credentials.
2. Link each account through Shawn’s roster form.
3. Verify that each linked leader sees only their own history.

**Done when:** Myra, Maizel, Rara, and Kiro have the intended account state and the access checks pass.

**Current state:** email-linking path is ready; Rara and Ronald are waiting to sign in once.

### Main topic 2 — First real weekly pilot

**Problem:** the workflow has been tested with fixtures, but not yet through one real Wednesday planning cycle.

**Phases:**

1. Record the four weekly slots and leader assignments.
2. Enter one approved song at a time, including one pending key and one missing link.
3. Copy the setlist into Messenger and compare it with the group-chat post.
4. Record any correction after Sunday and verify the recency result.

**Done when:** the team can complete one week without losing the original approved lineup or the reason for a correction.

**Current state:** local workflow is ready; real pilot execution is pending.

Pilot instructions are in [SONG-RECENCY-PILOT-RUNBOOK.md](./SONG-RECENCY-PILOT-RUNBOOK.md).

### Main topic 3 — Approved plan versus what happened on Sunday

**Problem:** backups are currently verbal, so recency may reflect the approved plan instead of the actual performer.

**Phases:**

1. Use the existing admin correction form for post-service song or singer changes.
2. Confirm the optional note is enough to explain a Sunday change.
3. Add an explicit actual-outcome status only if the pilot shows that corrections are not clear enough.

**Done when:** Shawn can distinguish “based on approved setlist” from a recorded post-service correction.

**Current state:** correction storage and controls exist; pilot validation remains.

### Main topic 4 — Pastora assignment and approval bottleneck

**Problem:** Pastora assigns leaders and approves songs through Messenger, which is the current delay point.

**Phases:**

1. Use Shawn’s admin assignment path during the pilot and list the exact assignment and approval delays.
2. Define Pastora’s role, permissions, assignment status, and approval status.
3. Add a Pastora view for missing assignments and waiting approvals.
4. Keep Messenger as a supported handoff until the app workflow is trusted.

**Done when:** Pastora can reduce repeated Messenger follow-ups without losing the original approval record.

**Current state:** Shawn’s admin assignment path is ready; Pastora access and approval states remain future scope.

### Main topic 5 — Repertoire and team-wide rotation

**Problem:** personal recency is working, but the future team view must show rotation regardless of singer.

**Phases:**

1. Validate the official team repertoire during the pilot.
2. Add team-wide last-performed dates and counts using the same setlist history.
3. Decide how translations, covers, medleys, and alternate song identities count.
4. Add team-wide oldest-first planning after the identity rules are approved.

**Done when:** Shawn can find forgotten songs for the whole team without confusing a personal save with an official song.

**Current state:** personal view and official repertoire source exist; team-wide view is future scope.

### Main topic 6 — Notifications and schedule reminders

**Problem:** Shawn wants reminders for submissions, changes, and incomplete weekly lists, but timing and recipients are
not finalized.

**Phases:**

1. Record which events matter during the pilot without sending email.
2. Decide recipients, Monday–Wednesday timing, stop conditions, and duplicate suppression.
3. Add notification records and an auditable delivery status.
4. Add email delivery only after the workflow is approved.

**Done when:** notifications reduce follow-up work and never become a second source of truth.

**Current state:** future plan; Messenger remains the communication channel.

### Main topic 7 — Hosted rollout and operational readiness

**Problem:** the hosted schema is now present, but hosted reads, writes, access boundaries, and pilot data remain
unverified.

**Phases:**

1. Review migrations, access rules, and the pilot acceptance cases. **Done locally.**
2. Apply the ordered setlist migrations only with explicit approval. **Done on 2026-12-12.**
3. Verify hosted reads, writes, access boundaries, and cleanup behavior.
4. Run the hosted pilot only after the weekly process is accepted.

**Done when:** the hosted environment matches the tested local schema and the product owner approves rollout.

**Current state:** schema rollout and empty pilot seed are complete; hosted assignment read/write was verified, while
song entry and real-week behavior remain.

## What we’ve agreed so far

- Saving a song is optional and personal. A leader can save a random discovery, an official song, or a particular version for its key or reference link.
- The official repertoire is the pool a team can choose from. An official song stays available when it sits out a week.
- Pastora assigns one Praise leader and one Worship leader by messaging them directly. Pastora does not have app access during the pilot. Each leader sends their picks to Pastora for approval in Messenger. Shawn is the bandleader.
- The service order is fixed: two Praise slots, then two Worship slots. The assigned song leader can choose the order within their section. Show all four slots as soon as the week opens, including before the section leaders are assigned.
- The biggest delays are waiting for assignments and waiting for approval. During the pilot, a leader can enter and share one approved song while finding a replacement for their other pick. The second slot stays open until the next approval. The leader shares updates in the Messenger group chat.
- Fit the app around the existing Messenger routine. A leader can record their section and approved picks together when they have a song ready, and Shawn or a musician can add the key when it is known. The app is used when something is ready to record or the team needs to look up the setlist.
- The assigned section leader is the main singer for both songs by default. Use the team’s real roster names. The team assigns backups verbally, so the first version tracks main singers.
- Shawn or a musician supplies the key the band will play. Pastora can approve a song with its key still pending. Keep the key unset until Shawn or a musician enters it.
- The band needs the setlist by Wednesday of service week. The song leaders build up the lineup in the existing Messenger group chat, including YouTube links when available. The app brings the recorded approvals, keys, and reference links together. Show “Open slot” until an assignment or song is recorded. Show “Awaiting song” once the leader is known, and “Key pending” when an approved song still needs a key.
- A song title is enough to record or share an approved pick. The proposed Messenger copy is a plain-text song list with a title per entry, plus the key and YouTube link when available. Leaders can personalize the pasted message in Messenger.
- Keep the first approved lineup recorded in the app visible. Record who changed what and when. An explanatory note is optional.
- Plan the service ahead of Sunday. Shawn can record changes as admin after the service. If no correction is entered, the approved lineup remains the basis of recency and is labeled “Based on approved setlist.” The regular workflow requires no edits during the service.
- Start with each leader’s own recency. A later team view can use the same setlist history to show when anyone on the team last led a song.

## Selected design

- **Option A UI.** Show a Praise card and a Worship card with two song slots and one leader each. Show key and link
  details on the songs and use a readable label for an open slot or pending key.
- **Option A schema.** Keep the two leader assignments on the weekly setlist record. The four song slots reference
  that setlist and use stable song IDs for recency.
- **Messenger handoff.** The wireframe is the weekly setlist. The draft copy workflow passes plain text straight
  to the clipboard for a leader to paste and personalize in their existing group chat.

## Proposed rollout

| Milestone | Scope | Ready when |
| --- | --- | --- |
| 0. Agree on the workflow | Shawn walks through one sample week solo, trying both the Praise and Worship roles. Include a song with no YouTube link and a message he can paste and edit. | Shawn can run through a Wednesday lineup, confirm the Messenger handoff, and decide whether it is ready for the song leaders to try. The product owner approves the first implementation slice. |
| 1. Record weekly setlists | Show two Praise slots followed by two Worship slots. Let leaders enter approved songs when ready, order the two songs in their section, and copy a song list for Messenger. Track recorded assignments, keys, and optional YouTube links. Preserve the first approved lineup recorded in the app and later changes. | A leader can enter and copy an approved song by title even when the key and link are missing. The app shows Praise first even if Worship posts first. Shawn can record a correction and trace it back to the first approved lineup. Verify the agreed permissions. |
| 2. Track personal song recency | Use past weekly setlists and corrections to show each leader what they sang recently and which repertoire songs have been out of rotation longest. Label entries based on the setlist. | Correcting a song or singer updates the right leader’s history using the service date. Future and canceled services are excluded, and songs with no history are clearly identified. |

Each milestone can contain several implementation phases. Review each phase’s results and get product-owner approval before advancing.

## Draft phase gates

This draft is for review. Each numbered gate is one implementation phase small enough to review locally. Cap source
lines at 120 characters and each phase at 50 changed lines of code. The proposed count is additions plus deletions
across source, tests, fixtures, and migrations. Split a phase before committing if its diff would exceed 50 lines.
Review the diff and the actual check results before moving to the next phase.

### One acceptance case from setlist to history

In the sample week, Worship is entered first. Rara has one approved Praise song and one open slot. Her approved song
has a title, with its key pending and its YouTube link omitted. The setlist still shows Praise first and can produce
a pasteable message from the approved picks. Once Sunday has passed, the same song ID, service date, and lead singer
are the basis of recency. If Shawn later records that Kiro led that song, the corrected entry counts for Kiro on that
Sunday. The original approved lineup stays available.

### First gates to review

| Gate | Scope | Passes when |
| --- | --- | --- |
| 0. Agree on shared fields | On paper, map the page to the service date, section, slot, main singer, song ID, and optional key and link. Agree on the first Messenger copy scope. | Shawn can trace the example above from entered song to stored record to later recency. Planning only. |
| 1. Define the sample setlist | Add the typed sample data for the four slots using the agreed fields. | The sample represents both approved songs and open slots, including a title with no key or link. Typecheck passes. |
| 2. Show a read-only setlist | Render the sample week using the existing React app. | Praise appears before Worship even when Worship was entered first, and the open slot and pending key are easy to distinguish. |
| 3. Enter an approved title | Let a leader add an approved title to an open slot in the sample UI. | The sample updates the right slot with a title alone. The untouched slots retain their values. |
| 4. Format the Messenger message | Turn the agreed selection of approved entries into plain text. | The result includes song titles and includes keys and links when supplied. An open slot contributes no song. |
| 5. Copy the message | Connect the plain-text result to the setlist page. | Shawn can paste the result into a draft message and edit it in his own style. |

Run `pnpm typecheck` for TypeScript changes and the relevant `pnpm test` cases for behavior changes. For UI phases,
walk through the sample case as part of the check. If the implementation and tests would exceed the cap, split the
behavior into smaller slices and verify each slice before committing it.

### Appended sub-phase sequence

| Sub-phase | Scope | Status |
| --- | --- | --- |
| 2A. Recency read | Calculate personal latest date and count from past setlists. | Done locally. |
| 2B. Recency bulletin | Show recency for saved-week leaders. | Done locally. |
| 2C. Longest gap | Order recorded songs oldest first. | Done locally. |
| 2D. Repertoire merge | Add official songs and label never-performed songs. | Done locally. |
| 2E. Admin maintenance | Let Shawn add or remove official repertoire songs. | Done locally. |
| 2F. Standalone history | Give Shawn one page to review a selected singer’s full history. | Done locally. |
| 2G. Personal self-scope | Let linked songleaders view only their own history; keep admin all-singer access. | Done for linked accounts. |
| 2H. Account linking | Link Rara and Ronald by approved email after their first sign-in. | Email-linking path is ready; first sign-in and self-scope verification remain. |

### What the later gates must prove

- **Complete the sample UI.** Draft separate phases for key entry, optional reference links, and ordering within a
  section. Shawn then walks through one sample week before deciding whether to try it with the leaders.
- **Store the same setlist shape.** After the sample workflow is approved, draft separate phases for song identity,
  setlist storage, team access, and connecting the page to reads and writes. Verify in an approved test environment
  that the list survives a reload. Team data needs access rules in place before it becomes available to users.
- **Preserve the approved lineup and corrections.** Verify that a correction updates the current record and leaves the
  first approved lineup available. Keep corrections and their dates traceable.
- **Show personal recency.** Draft the calculation and the display as separate phases. Verify that the sample song
  appears for the correct singer and Sunday, including after a correction. Entries for future services, canceled
  services, and open slots stay out of the history.
- **Maintain repertoire memberships.** Let Shawn add or remove official team songs through an admin-only path, then
  keep the read/merge view current.

## Gate verification record

| Gate | Local commit | Verified |
| --- | --- | --- |
| 1. Typed sample | `a668221` | TypeScript, formatting, and the four-slot fixture. |
| 2. Read-only page | `7a72a49` | TypeScript and the rendered slot order and pending states. |
| 3. Approved title | `e13bb96` | Entry updates one slot and leaves the other three intact. |
| 4. Message format | `1d5afb0` | Plain text includes available keys and links and omits open slots. |
| 5. Copy setlist | `7eae203` | Full list copies in service order and clipboard failure is visible. |
| 6. Set key | `96a6eda` | An entered key appears on the page and in the copied text. |
| 7. YouTube reference | `253aea9` | Optional YouTube reference appears in the copied text. |
| 8. Swap songs | `7e874e6` | Songs move with their keys and links within one section. |
| Responsive review | `4a6310b` | Live page checked for overflow at 1440, 768, and 375 pixels. |
| Song identity | `36736c3` | Temporary PostgreSQL verified generated IDs, title rules, and denied client access. |
| Weekly setlist storage | `b238aa6` | Both SQL migrations ran in temporary PostgreSQL using PGlite. |
| Team ownership and reads | `3db7e61` | PGlite verified that two teams see only their data, outsiders see nothing, and anonymous reads and client writes are denied. |
| Saved setlist read | `6ad2cdf` | Saved rows map into the Praise and Worship cards; Vitest and typecheck passed. Hosted Supabase was not changed. |
| Approved title save path | `0e5ed0e` | A temporary Vitest UI check confirmed that a stored setlist submits an approved title with its slot. |
| Weekly setlist write policies | `f50b1df` | All local migrations executed in temporary PGlite; six relevant policies were present. Hosted Supabase was not changed. |
| Key and link persistence | `a60ddc4` | Existing saved items persist key and YouTube-link edits; typecheck, focused Vitest, and a temporary UI check passed. |
| Song identity reuse | `894a6c2` | Existing exact-title catalog rows are reused; duplicate-reuse test, typecheck, and focused Vitest passed. |
| Correction-history storage | `9b6d77c` | Migration created planning/correction fields, before/after values, notes, timestamps, and two team-scoped RLS policies in PGlite. |
| Correction-history writer | `78620a9` | Authenticated repository writer records the changed field and before/after values; unit test, typecheck, and focused Vitest passed. |
| Admin correction permission | `e11600f` | Planning writes remain team-member scoped; correction writes require the existing admin RPC and admin RLS policy. |
| Admin correction form | `5cee8e8` | Admins can record a saved-week correction with field, previous value, new value, and optional note; UI test passed. |
| Admin correction RPC | `8eb5aa8` | PGlite changed an exact slot key and wrote one correction-history row; hosted Supabase was not changed. |
| Applied correction UI | `9652ebc` | Typecheck, focused UI tests, formatting, and the 37-line diff budget passed. |
| Identity correction RPC | `cbbc221` | PGlite replaced a slot song and section leader and wrote two correction-history rows. |
| Correction choice loaders | `6cda272` | Typecheck and formatting passed for shared song and named member loaders; hosted Supabase was not changed. |
| Identity correction action | `954c0ed` | Typecheck and formatting passed for the stable-ID admin RPC wrapper. |
| Identity correction controls | `aa91777` | Typecheck, focused setlist tests, temporary admin-flow test, and the 49-line diff budget passed. |
| Correction refresh and history | `9b8ebe1` | Typecheck, formatting, focused setlist test, temporary history UI test, and the 50-line diff budget passed. |
| Named saved-setlist leaders | `e9428c1` | Typecheck, formatting, focused setlist test, and temporary no-account roster mapper test passed. |
| Roster identity corrections | `fc82de7` | PGlite verified roster and legacy singer updates with two correction-history rows; migration stayed at 50 lines. |
| Roster correction choices | `4627245` | PGlite returned `Kiro, Rara`; typecheck, formatting, and focused setlist UI test passed. |
| Admin roster management | `f5ee7d2` | PGlite created an account-less member, then renamed and linked it to an auth user; migration stayed at 35 lines. |
| Admin roster save path | `cc202b4` | Typecheck, formatting, and the 19-line repository/type slice passed. |
| Admin roster maintenance form | `db7105a` | Typecheck, formatting, 48-line diff budget, and temporary admin rename UI test passed. |
| Pilot roster verification | `local-only` | PGlite verified all four names, with two linked identities and two account-less identities. |
| Personal recency read model | `d435465` | PGlite returned latest date and counts, excluded a future service, and ordered newest first. |
| Personal recency repository read | `e370f4c` | Typecheck, formatting, and the 31-line typed repository slice passed. |
| Personal recency bulletin | `d55a421` | Typecheck, formatting, focused setlist UI test, and saved-week bulletin test passed. |
| Oldest-first recency view | `49402e6` | Typecheck, formatting, existing UI test, and focused longest-gap ordering test passed. |
| Team repertoire source | `71b4ddc` | PGlite applied all migrations; a member saw its team row and anonymous reads were denied. |
| Team repertoire read wrapper | `c9064cc` | Typecheck and formatting passed for the typed team membership read. |
| Repertoire and recency merge | `0444171` | Typecheck, formatting, existing UI test, and focused no-history merge test passed. |
| Admin repertoire maintenance | `40df27f` | PGlite retained an admin insert and rejected a non-admin write; migration stayed at 24 lines. |
| Admin repertoire repository wrapper | `1842163` | Typecheck, formatting, and the focused RPC payload contract test passed in 30 changed lines. |
| Admin repertoire form | `7d2a4f2` | Typecheck, formatting, existing setlist UI test, and focused add/remove form test passed at 50 changed lines. |
| Standalone song recency | `f6cc094` | Typecheck, page formatting, existing setlist UI test, and focused singer-history ordering test passed at 46 changed lines. |
| Songleader personal self-scope | `5d5fa3e` | PGlite verified admin 1/self 1/other 0; focused self-scope UI test, typecheck, and formatting passed at 45 changed lines. |
| Songleader self-scope regression | `a67937f` | Non-admin UI test loads only the signed-in leader ID; typecheck and focused Vitest passed in 26 changed lines. |
| Post-service correction contracts | `95a01e5` | Key and singer corrections send the exact slot, before/after values, replacement ID, and note; focused Vitest and typecheck passed in 39 changed lines. |
| Admin leader assignment | `1eda19e`, `89b1eab`, `3bca2d0` | Roster-scoped assignment RPC, repository contract test, admin panel, existing UI test, and typecheck passed. |
| Account-link preparation | `4c80836` | Focused roster payload test, existing setlist UI test, typecheck, and formatting passed. |
| Roster email linking | `0222971`, `f67645a`, `91de038` | Protected email resolver, repository contract test, UI test, and typecheck passed; hosted function is included in the schema rollout. |
| Pilot runbook | `28fa17f`, `a67937f`, `3bca2d0` | Full Vitest (109 tests), typecheck, and diff checks passed; real execution awaits the two first sign-ins. |
| Hosted setlist schema rollout | `2026-12-12` | Applied the 19 ordered setlist migrations through `202612120013`; verified seven tables and the hosted admin assignment function. No pilot rows were inserted. |
| Hosted pilot seed and assignment check | `2026-12-12` | Created `SongKeyFinder Pilot Team`, the `2026-12-20` empty setlist, and Myra, Rafonzel, Ronald, and Maizel; read the setlist in the app and reversibly saved then cleared two leader assignments. |
| Signed-out setlist fallback | `e899c68` | Signed-out visitors keep the sample week without querying protected setlists; full Vitest (110 tests), typecheck, and diff checks passed. |
| Hosted song-entry smoke test | `2026-12-12` | Shawn saved a temporary sample title into Praise 1, saw it render with `Key pending`, then removed it; verification returned zero remaining test rows. |
| Team song identity rule | `d236b5c` | Stable catalog IDs are the identity; no fuzzy grouping is used. |
| Team recency read model | `66f29bd` | Local SQL read model; hosted migration applied and function access verified on 2026-12-13. |
| Team recency repository | `cb60060`, `505a34a` | Typed wrapper and contract test passed. |
| Team recency page | `5e72801`, `94e9cb0`, `4eb56fa` | Card, wiring, ordering test, typecheck, and 112 tests passed. |

The [weekly setlist migration](../../supabase/migrations/202612100002_create_weekly_setlists.sql) was checked for
partial lineups, optional keys and links, slot uniqueness, valid sections, foreign keys, and blocked client access.
The [team access migration](../../supabase/migrations/202612100003_scope_weekly_setlists_to_teams.sql) requires
a team for each setlist. It assumes the earlier setlist table is empty. Assign ownership before applying it to
any environment with existing setlist corrections. Human-readable identity controls and Pastora-specific permissions belong to later gates.
These tests used a temporary database. Hosted Supabase remains a separate rollout decision.

## Future plans

- **Team access.** The director will handle Gmail access later. Use real display names on test roster entries during the prototype.
- **Director’s assignment and approval tools.** Consider giving Pastora a dedicated view of which sections need a leader and which song picks are waiting for approval. Confirm what causes the delays before designing the tool.
- **Email notifications.** The agreed triggers for Shawn as admin are the first setlist submission, a song change, and a singer change. Clarify which submission should trigger the email now that individual leaders submit picks for approval. Decide separately whether teammates receive emails and whether to send scheduled submission reminders.
- **Scheduled setlist updates.** Revisit Monday–Wednesday updates if the team still needs help catching incomplete lists after trying the setlist page. Decide who receives an update and when it should stop.
- **Team-wide recency rollout.** Local read model and card exist; pilot validation precedes hosted rollout.
- **Reusable setlist templates.** Save a lineup for a future service if the team needs it.

## What exists today

`saved_songs` is a user-owned record of a song and its key. It stores a title, optional artist and YouTube reference, key and mode, and save timestamps. The row ID identifies that personal record. The idempotency key identifies a save operation for retries. Owner-scoped access and the designated admin path apply to those rows. [Table definition](../../supabase/migrations/202611210001_create_saved_songs.sql), [retry key migration](../../supabase/migrations/202612010001_add_saved_song_idempotency.sql), [admin access design](./ADMIN-SAVED-SONG-ACCESS-PRD.md).

## Recommended database shape

Create a separate setlist backed by a shared song ID. Start with one shared setlist per service and one leader assignment per section. Each song uses its section’s leader as the planned main singer. The same song can be in several personal libraries, in the team’s repertoire, and on many setlists. Its identity belongs in one place. Each relationship records a different fact.

| Proposed record | What it owns |
| --- | --- |
| `songs` | Stable song ID and shared title and identifying metadata. A particular recording or performance key can vary while the song ID stays the same. |
| `saved_songs` | Existing personal record and version details. A future nullable `song_id` can link it to a shared song when the match is intentional. |
| `team_repertoire` | Which songs are available to a team, with one membership per `team_id` and `song_id`. |
| `setlists` | A team’s service date and its two leader assignments, `praise_leader_id` and `worship_leader_id`. Show progress from the individually approved song entries. |
| `setlist_items` | Setlist, section, position within the pair, song ID, service key once set, and an optional YouTube reference. An approved song records who entered it and when. A slot can exist while its leader or song is pending. |
| `setlist_changes` | Changes to the lineup, including song, key, and singer changes. Record who made each change, when, what changed, and whether it was a planning update or a correction to what happened. A short note can add context. |

Pastora can approve one song while the other is open. The leader can enter the approved song and return later with the replacement.

Derive recency from past services using their service date. Start from approved song entries and apply authorized changes and any corrections reported after the service. Open slots stay visible on the setlist and enter recency only once an actual song is recorded. Show “Based on approved setlist” for entries inferred from the plan and “Corrected after service” for entries updated to reflect what happened. Keep the time of the correction available in the change history. Use the main singer on each entry for personal recency. Marking a canceled service should exclude its lineup from recency.

## Trade-off and migration

Referencing `saved_songs.id` directly would be quick for a personal prototype. It ties shared history to one person’s editable, deletable save and gives the same song different identities across leaders. The shared-ID design adds catalog and team-access rules, but supports both personal and team recency on the existing database. The main implementation cost is deciding who can use or edit shared songs and testing those permissions along with the existing owner/admin access.

Keep existing saves and their IDs. A team can add a song directly to its repertoire without a personal save, a key, or a YouTube link. Offer existing song matches during selection and let a leader enter a new title when there is no match. Let people link an older personal save deliberately, using title and artist as search hints. Defer any bulk reconciliation until matching rules are agreed. This lets the personal library continue working independently while links are introduced gradually.

## Questions to settle for weekly setlists

1. **Would earlier assignment visibility help?** Try letting leaders record their section with their approved picks first. Revisit earlier entry if the team wants to see assignments before any songs have been approved.
2. **Which list is most useful to copy?** Try copying a leader’s section and the current whole list in the sample week to see which fits how leaders append songs in Messenger.
3. **Who counts as everyone?** Confirm which people can see and edit shared songs and setlists. Personal saves are a separate feature.
4. **When should older corrections get reviewed?** Shawn can record corrections as admin. Decide whether changes made weeks later should also be reviewed by Pastora and what cutoff would apply. Keep the first approved lineup and change history in either case.
5. **What counts as one song for rotation?** A key change usually keeps the same song ID. Decide whether translations, covers, and medleys should count together or separately.
