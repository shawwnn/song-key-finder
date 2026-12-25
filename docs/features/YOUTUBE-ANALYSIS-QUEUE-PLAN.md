# YouTube Analysis Queue and Setlist Integration

## Follow-up order

First verify the [guest batch visibility fix](./YOUTUBE-QUEUE-GUEST-VISIBILITY-FIX.md).
Then restore the Analyze form and Smart Fill. Plan richer setlist form integration last.

Status — Groups 1 through 3 prepared. Production rollout awaits owner approval.

Branch — codex/youtube-analysis-queue-planning

## Purpose

Provide a single shared queue for YouTube key analysis. Process songs sequentially, show progress from any page, and bring the existing Analyze experience into authorized setlist editing. Signed-in users can follow their results across devices. Guests can analyze within their browser session.

This is the master planning record. Use it when breaking the work into smaller plans. The feature has not been implemented or released.

## Approved product behavior

### Capacity and processing

- There are ten shared spots across all user types. One song can be processing and up to nine can be waiting. If nothing is processing, capacity still totals ten.
- Process one song at a time automatically through the existing authorized analysis provider.
- A new submission when all spots are occupied receives the friendly message “We’re analyzing other songs right now. Try again in a little while.”
- Mark an individual failure and finish the initial pass before retrying a temporary failure once. Each song gets at most two automatic attempts in total. Invalid links fail immediately.
- Honor provider backoff. The exact retry timing and definition of the first pass for an ongoing shared queue require detailed design.

### Analyze and navigation

- Users can submit YouTube links from Analyze. Show a song's status and estimated key and mode when available.
- Show the activity indicator in the existing sticky navigation header while the user has queued, processing or waiting to retry entries. It remains accessible across app pages.
- Hide the indicator as soon as no relevant work remains. Opening it shows a bottom sheet on mobile and a side panel on desktop, keeping the current page in place.
- Use the selected waveform SVG for Queued and the spinning record SVG for Processing. Animate only while a job is actually processing. Include readable status text and respect reduced motion.
- Show completed keys, retry timing when known, and final failure messages with a Retry action using text and appropriate controls.
- When the last relevant entry finishes, show an eight second notification with View results. This opens the results panel even after the header indicator disappears.
- Keep each temporary completed or failed result available under Analyze for 24 hours from its completion. This includes setlist analysis results. Explicitly saved songs and stored setlist keys retain their existing behavior.

### Setlists

- When an authorized editor adds a valid YouTube link to a song without a key, start analysis automatically if a shared spot is available.
- Show the song's status beside its title. Fill an empty setlist key after a successful analysis and label the detected key as estimated. Existing manual keys remain protected.
- When the queue is full, keep the song and link saved. Show the friendly busy message and a Try again action on the setlist song.
- Allow editors to change the link while the entry is queued. Use the new link when processing starts. Lock link editing during processing.
- Recheck the item, URL, permission and existing key before applying a result. Ignore stale results if another session changed the item or its link.
- Setlists use the same capacity and retry policy as Analyze.

### Accounts, guests and visibility

- Signed-in users can see their own analysis results on PC and mobile using the same account. Authorized team members can view setlist results according to existing setlist permissions.
- Guests can analyze in their current browser session. Guest access does not provide account sync.
- When a guest signs in, offer to transfer their current results to their account. Transfer only with consent and preserve the original expiry.
- Shared capacity does not grant access to another user's private video links or results. The panel may show the overall occupied count without revealing private details.

### Video previews and result navigation

- Before adding links from Analyze to the queue, fetch each public video's title and show a review card. Place the title and link in a vertical stack on the left two-thirds; place the thumbnail in the right third.
- Keep the queue usable when YouTube metadata cannot be read. Label the title as unavailable and retain the validated link and derived thumbnail.
- Persist detected titles with queue entries so refreshes and signed-in cross-device views keep the same label. Derive thumbnails from the validated YouTube video ID.
- Show the same two-thirds/one-third title, link and thumbnail layout for queue entries, including the active processing item.
- “View post” closes the activity panel and opens the matching shared post under Songs. Highlight and scroll to the requested post.
- “View results” remains an eight-second notification action. Unexpired results remain available under Analyze for 24 hours.

## Current repository behavior

- client/analysis/analysis-manager.ts manages one active analysis. Starting another stops the current one.
- client/pages/Analyze.tsx offers replacement or waiting for an existing analysis.
- client/components/layout/AppShell.tsx has a sticky header and includes ActiveAnalysisStrip across routes. The strip currently displays a single processing analysis.
- client/lib/active-analysis-storage.ts stores one active analysis in browser session storage. It cannot synchronize across devices.
- server/routes/analyze.ts accepts one URL and polls through an opaque application token.
- server/analysis/token-store.ts stores token mappings in process memory and reserves one active slot per authenticated user. A server restart loses those mappings. Guests do not have an account slot.
- The existing cancellation endpoint releases the application slot. It cannot guarantee that the provider stops its job.
- client/components/weekly-setlist/AdminSetlistEditor.tsx and client/pages/WeeklySetlist.tsx handle setlist links and keys. Neither currently invokes analysis.
- The existing saved-song sign-in handoff in client/lib/pending-saved-song.ts carries an individual result through sign-in for review. A queue transfer needs separate handling for pending and active entries.

## Proposed architecture

Evaluate a server-coordinated queue with durable, account-scoped records in the existing Supabase environment and processing through the integrated Express application. The implementation approach needs a separate architecture decision.

The shared limit requires atomic admission, ordering and a single active claim across server instances. The design must recover from process restarts and prevent duplicate submissions when a provider request has an uncertain outcome. Determine how processing continues when browsers close and how work resumes after hosting suspension.

A browser-managed queue would have lower infrastructure complexity but cannot reliably provide shared capacity, account synchronization or progress when the browser closes. Compare the server options against current Render and Supabase capabilities, operational cost and maintenance before choosing an execution mechanism. Any background job system, persistent queue storage, infrastructure changes or paid service requires product owner approval.

Keep provider credentials and provider job IDs on the server. Reuse the existing single URL API where appropriate. Define any additional API contracts during the detailed design phase, including stable errors and ownership checks.

## State and edge cases to specify

| Situation | Expected behavior |
| --- | --- |
| A song is admitted | Show Queued until it is claimed for processing. |
| A song starts | Show Processing and animate its record icon. |
| A temporary failure occurs | Mark the attempt failed, wait until the initial pass is complete, then retry once with provider backoff. |
| A permanent failure occurs | Show the final failure immediately with a useful message. |
| A song succeeds | Show its estimated key and mode, and apply an eligible setlist key. Start its 24 hour result window. |
| A user changes a queued link | Use the updated link for the next attempt. Define deduplication and ordering in the detailed plan. |
| A link changes elsewhere during processing | Ignore the stale result and protect the current setlist data. |
| The queue is full | Show the selected friendly message. Offer Try again on the setlist song. |
| A user refreshes or changes pages | Restore authorized activity. Signed-in users can access it on another device. |
| A guest signs in | Offer transfer of current results with consent. |
| The server restarts or the provider times out | Recover safely where possible. Avoid duplicate submissions and show a clear state if recovery is uncertain. |
| The result expires | Remove temporary access after 24 hours. Preserve explicitly saved songs and setlist keys. |

## User journeys

### Analyze

1. The user enters a supported YouTube video link in Analyze.
2. Validate the link and submit it to the shared queue. If accepted, show its status and the header indicator. If full, show the selected busy message.
3. The user can navigate elsewhere and open the activity panel from the header. Signed-in users can see the same activity on another device.
4. When processing finishes, show the estimated key and mode or the final failure. After the last active entry finishes, hide the header indicator and show View results for eight seconds.
5. Users can reopen unexpired results under Analyze for 24 hours from each result's completion.

The exact input layout for submitting several links together remains to be designed. The shared capacity applies to individual songs regardless of the entry form.

### Setlist

1. An authorized editor adds a valid YouTube link to a setlist song with no key.
2. Submit the song automatically when a spot is available. Display Queued or Processing beside the song.
3. While queued, an editor can change the link. During processing, link editing is locked.
4. On success, fill the empty key after checking the current item and permissions. On failure, show the reason and the available retry action.
5. If the queue is full, keep the setlist data and offer Try again beside the busy message.

### Guest sign-in

1. A guest starts analysis in the current browser session.
2. After sign-in, offer to transfer their current results to the account.
3. Transfer with consent. Keep the original expiry. If consent is declined, leave the account unchanged.

Handling of work still pending at sign-in belongs to the architecture plan.

## Decisions for the breakout plans

- Define the initial pass for a continuously shared queue so retries cannot starve when new songs arrive.
- Decide how Analyze accepts several links, validates duplicates and reports partial admission when fewer spots are available than submitted links.
- Decide how retries count against the ten spots and how to order them fairly.
- Define transient error codes, backoff, maximum wait and handling for uncertain provider submissions.
- Decide which controls users need for waiting entries, including removal and manual retry. Define the effects of stopping work already submitted to the provider.
- Decide whether editing a queued link keeps its position and how to handle duplicates.
- Define how guest sessions are identified, protected and transferred, including what happens to active or pending entries at sign-in.
- Define the Analyze results layout, expiry cleanup and recovery when browser storage is unavailable.
- Choose the durable storage and execution design, including authorization, concurrency, deployment limits and cost.
- Confirm provider terms, authorized YouTube access and current provider quotas before enabling the new flow.

## Proposed breakout plans

### 1. Architecture and contracts

Document storage, queue ordering, atomic admission, processing ownership, recovery, retention and API contracts. Compare deployment options and obtain approval for material architecture changes.

Acceptance evidence should cover simultaneous submissions, one active job across instances, restart recovery, authorization and safe handling of uncertain provider responses.

### 2. Queue and provider integration

Design submission, polling, retry scheduling and terminal states around the existing provider adapter. Specify rate limits, backoff, failure mapping and cleanup.

Acceptance evidence should cover ten occupied spots, an eleventh submission, sequential processing, retry ordering, permanent errors and provider outages.

### 3. Analyze and shared navigation

Design the conditional header indicator, mobile sheet, desktop panel, accessible status visuals, eight second notice and 24 hour results view. Include guest and signed-in states.

Acceptance evidence should cover navigation, refresh, cross device access, reduced motion, keyboard access, offline status and result expiry.

### 4. Setlist integration

Design authorized automatic submission, inline status, busy recovery, link locking and safe application of estimated keys.

Acceptance evidence should cover permissions, manual key protection, edits from another device, changed queued links, duplicate links and failed analysis.

### 5. Release preparation

Review privacy, provider authorization, operational costs, hosting limits, observability and recovery procedures. Define rollout and rollback steps and obtain release approval.

## Execution rules

- Organize work into major subgroups, phases and small implementation subphases.
- Each implementation subphase has a maximum of 50 changed lines of source code. Count additions and deletions, including tests. Keep each source line within 120 characters.
- Review each subphase against its acceptance criteria. Run the relevant checks for the changed behavior before committing. If a safe change cannot fit, split the work at a coherent boundary before implementation.
- Commit each completed subphase locally, then proceed automatically to the next subphase in the same major subgroup. Keep unrelated workspace changes out of these commits.
- At the end of each major subgroup, make one additional local summary commit. Record the subphase commit IDs, what each delivered, how they connect, verification evidence and any remaining risks.
- Pause before starting a new major subgroup. Review the summary and obtain the owner's direction for the next subgroup. Existing architecture and release decisions still apply.
- These rules apply to the future implementation. Planning documents may be longer than 50 lines. No remote push is included.

## Major subgroups

1. [Architecture and queue processing](./YOUTUBE-QUEUE-GROUP-1.md) — phases 1 and 2, [complete](./YOUTUBE-QUEUE-GROUP-1-SUMMARY.md).
2. [Analyze and setlists](./YOUTUBE-QUEUE-GROUP-2.md) — phases 3 and 4, [summary](./YOUTUBE-QUEUE-GROUP-2-SUMMARY.md).
3. [Release preparation](./YOUTUBE-QUEUE-GROUP-3.md) — phase 5, [summary](./YOUTUBE-QUEUE-GROUP-3-SUMMARY.md).

The group plans contain proposed subphases. File names and boundaries can be refined after architecture decisions. Each group has its own summary record.

## Handoff checklist

Each breakout plan should identify its owner, affected files, dependencies, acceptance criteria, failure cases and evidence required for completion. Link it from this document and record decisions that change the approved behavior.

### Setlist form implementation update

The approved YouTube-first setlist form and Smart Fill decisions are implemented on the local
`codex/setlist-smart-fill` branch. See the [implementation summary](./SETLIST-ANALYZE-FORM-INTEGRATION-IMPLEMENTATION.md)
for scope, verification and the linked subphase commits. This branch has not been pushed or deployed.

The architecture plan comes first. Queue processing and the shared interface depend on its contracts. Setlist integration depends on working queue behavior and verified setlist permissions. Release preparation depends on evidence from all earlier plans.

## Scope and boundaries

Planning only. Implementation, migrations, new infrastructure, live provider calls and production deployment require the applicable approvals. Preserve the React and Express architecture and existing account and setlist permissions. Do not bypass YouTube restrictions or provider limits.

## Decision history

- Rounds 1–3 — Sequential multi-song analysis, a shared capacity of ten, automatic setlist analysis, retry passes and account access across devices were discussed.
- Rounds 4–6 — The owner selected the friendly busy message and private results with authorized setlist visibility. Mobile and desktop layouts and custom status icons were explored.
- Rounds 7–8 — The owner approved a conditional header indicator and View results notification.
- Rounds 9–10 — The owner approved 24 hour temporary results, including setlist results; one processing plus nine waiting spots; authorized editor access; guest analysis; and an eight second notification.
- Round 11 — The owner approved one retry after initial work, locking links during processing and 24 hour access to final failures.
- Round 12 — The owner approved Try again when a setlist is busy, editing queued links before processing, and transfer of guest results with consent.
