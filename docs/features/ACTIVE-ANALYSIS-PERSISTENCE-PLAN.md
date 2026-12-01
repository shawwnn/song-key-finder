# Active Analysis Persistence and Concurrency Plan

## Document purpose

This is the living specification and compliance record for persisting an active song analysis when a user navigates away from the Analyze page and for enforcing the approved per-user active-analysis limit.

Use this document to:

- resolve product, security, and architecture questions one at a time;
- record approved decisions before implementation;
- break the work into phase-gated deliverables;
- monitor compliance while files are being changed;
- capture newly discovered edge cases and risks;
- record actual verification evidence, limitations, and product-owner approvals.

This document distinguishes planned work from completed work. A checked box requires evidence in the implementation record or a linked test/review result. A phase is not complete merely because its code exists.

## PRD essentials

### Goal

Keep one active SongKeyFinder analysis visible and recoverable while the user navigates through the app or refreshes the browser, without introducing a queue, worker, database, or heavyweight background-processing system.

### User promise

While an analysis is running, the app shows a lightweight status strip with “Analysis in progress,” a shortened YouTube URL, and a link to Analyze. The strip disappears when the analysis completes, stops, or is replaced. Completion uses a short informational Sonner toast when applicable.

Authenticated users have one persistent active-analysis slot. Signed-out users may analyze, but their ongoing state is browser-bound and must not be described as durable account persistence.

### Current product capabilities to preserve

- YouTube URL validation and Express-backed asynchronous analysis.
- Honest processing, failure, rate-limit, and expiry states.
- Google authentication and Saved Songs ownership through Supabase RLS.
- Explicit Save result flow for authenticated users and the existing sign-in handoff for signed-out users.
- Existing Sonner feedback for Saved Songs actions.

### Definition of done

The feature is done only when:

- active analysis state survives route navigation and browser refresh when the server token remains valid;
- authenticated ownership and the one-active-analysis rule are enforced server-side;
- anonymous analysis remains available without weakening authenticated isolation;
- replacement behavior, sign-out privacy, expired-token recovery, provider-busy handling, and Saved Songs handoff are tested;
- the status strip is responsive, accessible, and lightweight;
- no provider job ID, secret, audio, or untrusted result is exposed in browser storage or logs;
- `pnpm typecheck`, `pnpm test`, `pnpm build`, and `git diff --check` pass;
- implementation evidence, limitations, and product-owner approval are recorded in this document.

### Do not touch

This feature must not:

- replace the React/Express architecture or introduce another backend service;
- add a queue, worker, Redis, database job table, or durable server-side job system;
- add audio uploads, analysis history, playlists, or other excluded product features;
- change Saved Songs schema, RLS ownership, or retention without a separate decision;
- expose provider job IDs or claim provider-job cancellation;
- promise restoration after Render restart, provider expiry, browser storage clearing, or browser closure;
- silently resubmit an unavailable analysis.

## Current baseline

Inspected on 2026-11-25.

- The application uses React, TypeScript, Vite, React Router, and the integrated Express server.
- `client/pages/Analyze.tsx` currently owns one analysis state machine and its polling loop.
- Navigating away from `/analyze` unmounts that state and loses the active analysis from the UI.
- `POST /api/analyze` returns a SongKeyFinder analysis token.
- `GET /api/analyze/:token` polls the provider job through the Express server.
- SongKeyFinder analysis tokens are stored in memory and expire after two hours.
- Magic Chords is the approved initial provider.
- The provider documentation recorded in the repository states a maximum of two concurrent running jobs per provider client and a status/result read limit; these limits must be re-verified before implementation.
- Supabase Google Auth and Saved Songs are implemented, but the analysis API currently does not associate analysis tokens with authenticated users.
- No implementation changes for this feature have been made yet.

Relevant baseline documents:

- `AGENTS.md`
- `docs/PRODUCT-SCOPE.md`
- `docs/DECISION-LOG.md`
- `docs/ACCEPTANCE-CRITERIA.md`
- `docs/SYSTEM-ARCHITECTURE.md`
- `README.md`

## Proposed outcome

The feature should allow a user to:

1. Start an analysis from the Analyze page.
2. Receive one persistent active-analysis slot when authenticated.
3. See clear loading/progress state for the active analysis.
4. Navigate to another route without losing active analysis state.
5. Return to Analyze and see the active analysis or recover from a failure.
6. Stop or replace the active analysis explicitly.
7. Review and optionally save a completed result when it is available in the Analyze flow.

The product must not claim that an upstream provider job was cancelled when SongKeyFinder only stops polling it.

## Scope boundaries

Included in this feature:

- One persistent active SongKeyFinder analysis per authenticated user under the approved concurrency policy.
- Persistent in-app analysis state across route navigation.
- Independent progress, completion, failure, stop, and retry states.
- Honest handling of expired tokens, provider failures, rate limits, and abandoned jobs.
- Automated tests, accessibility checks, responsive checks, and documentation updates.

Not included unless separately approved:

- Audio uploads.
- A queue or distributed worker system.
- Redis, a database table, or other persistent server-side job storage.
- Provider-job cancellation or deletion.
- Analysis history or a permanent analysis library separate from Saved Songs.
- Multiple persistent active analyses per authenticated user.
- A new backend framework or separate service.

## Non-negotiable constraints

- Preserve the React/TypeScript/Express architecture and existing `client/`, `server/`, and `shared/` structure.
- Do not expose Magic Chords provider job IDs to the browser.
- Do not store audio, secrets, provider job IDs, or unvalidated trusted results in browser storage.
- Keep provider calls inside the Express backend.
- Do not silently resubmit an expired analysis, because that can create duplicate provider jobs.
- Do not claim exact provider-wide enforcement when safeguards are only per process or per instance.
- Keep the existing Saved Songs ownership and RLS behavior unchanged.
- Use stable API error codes and avoid exposing stack traces, internal paths, or sensitive data.

## Phase status overview

| Phase | Purpose                                       | Status                                                       | Exit evidence required                                 |
| ----- | --------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
| 0     | Product, security, and architecture decisions | Decision checkpoint complete; technical verification pending | Technical findings and approvals recorded              |
| 1     | Analysis state-manager foundation             | Not started                                                  | Unit tests and focused client verification             |
| 2     | Multi-analysis user experience                | Not started                                                  | Responsive and accessible UI verification              |
| 3     | Browser persistence and restoration           | Not started                                                  | Storage tests and refresh/navigation verification      |
| 4     | Server ownership and concurrency enforcement  | Not started                                                  | API/auth/security tests, if approved                   |
| 5     | Integration hardening and release review      | Not started                                                  | Full checks, edge-case review, documentation, approval |

Never mark a phase complete without recording the commands, tests, manual checks, limitations, and product-owner approval where applicable.

## Implementation delivery plan

### Working branch

`codex/active-analysis-persistence`

The branch is created from the current `main` baseline. This planning checkpoint does not implement the feature UI or API behavior.

### Small-phase rule

Each implementation phase must change no more than approximately 200 production-code lines. Documentation, tests, and generated files are tracked separately, but a phase should still remain small enough for a human reviewer to understand in one sitting.

If a phase would exceed the limit, stop at the phase boundary and split the work before editing further. Do not compress code unnaturally just to meet the line budget.

### Desktop readability rule

All new or substantially edited code must use fixed, reviewable line widths:

- target maximum: 100 characters per source line;
- no intentionally unbounded JSX, object literals, or chained expressions;
- wrap JSX props and conditional rendering across readable lines;
- preserve two-space indentation and the repository’s Prettier conventions;
- verify long-line compliance before each phase commit.

The UI must also remain readable at desktop widths without horizontal scrolling. The status strip may wrap on small screens, but desktop layouts should use bounded containers and predictable spacing.

### Phase breakdown

| Phase | Scope                                                            | Production-code budget | Exit gate                                                     |
| ----- | ---------------------------------------------------------------- | ---------------------: | ------------------------------------------------------------- |
| P0    | Branch, PRD, contract, and implementation checklist              |                0 lines | Plan reviewed and branch verified                             |
| P1    | Shared analysis types and validated browser-storage utility      |             ≤200 lines | Pure unit tests pass; no UI behavior changed                  |
| P2    | Application-level analysis manager and polling lifecycle         |             ≤200 lines | One active record, route persistence, cleanup tests           |
| P3A   | Server auth verification and token ownership primitives          |             ≤200 lines | Auth verifier and token-store tests                           |
| P3B   | Analyze-route ownership and active-slot enforcement              |             ≤200 lines | Isolation, expiry, limit, and provider-busy tests             |
| P4    | App-shell status strip and Analyze-page active state             |             ≤200 lines | Responsive/accessibility review and UI tests                  |
| P5    | Replacement, sign-out/resume, completion toast, and Save handoff |             ≤200 lines | End-to-end state transitions and Saved Songs regression tests |
| P6    | Hardening, documentation evidence, and release review            |             ≤200 lines | Full checks, diff review, limitations, approval               |

### Phase sequencing rules

1. Complete and review each phase before starting the next.
2. Keep each phase in a separate commit unless a product owner approves combining them.
3. Run focused tests after every phase and the full suite at P6.
4. Do not change the public API contract silently; update `shared/api.ts` and this plan together.
5. Do not begin P3 until the server-side authentication and ownership approach is confirmed in code review.
6. Do not add durable storage, queues, workers, or provider cancellation as a workaround for a failed phase.

### Phase implementation checklist

- [ ] P0 branch and plan checkpoint complete.
- [x] P1 storage/types complete and verified.
- [x] P2 analysis manager complete and verified.
- [x] P3A server auth and token ownership primitives complete and verified.
- [x] P3B analyze-route ownership and active limit complete and verified.
- [x] P4 status strip and Analyze UI complete and verified.
- [x] P5 replacement, auth transitions, toasts, and saving complete and verified.
- [ ] P6 full verification and product-owner approval complete.

## Phase 0 — Product and architecture decisions

Phase 0 is intentionally being answered one question at a time. Pending questions should remain pending until the product owner answers them.

### Decision 0.1 — What does “each user” mean?

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** One active analysis may be persistent per authenticated Supabase user.

**Interpretation:** The feature will not support two persistent active analyses per user. The active analysis must be associated with the authenticated user and enforced through the approved server architecture. The implementation must not imply that anonymous or browser-only limits provide equivalent per-user enforcement.

**Implications:**

- Express must establish the authenticated user identity before applying the persistent-analysis limit.
- A second active persistent analysis for the same authenticated user must be rejected or prevented according to the later UX decision.
- The analysis token must remain owned by the authenticated user and must not be usable by another user.
- The provider’s shared concurrency limit still needs separate verification; one active analysis per SongKeyFinder user does not guarantee one active provider job globally.
- Anonymous analysis remains a separate policy question and is not covered by this decision.

### Decision 0.2 — Anonymous-user policy

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** Signed-out users may continue to run analyses.

**Requirement:** The product must visibly communicate to signed-out users that an analysis is still ongoing, even though it is not associated with an authenticated account. The UI must not describe this as durable per-user persistence.

**Implications:**

- Anonymous analysis remains available without requiring Google sign-in.
- The ongoing-analysis indication must be understandable while the user remains in the browser session.
- The product must clearly distinguish anonymous session continuity from authenticated user persistence.
- Refresh, browser-close, server-restart, and provider-expiry behavior remain subject to the later persistence decision.

Decide whether signed-out users may:

- run one analysis;
- run up to two analyses;
- run analyses with only a per-browser limit;
- be required to sign in before analysis.

The existing product allows anonymous analysis, so requiring sign-in would be a scope change requiring explicit approval.

### Decision 0.3 — What does persistence cover?

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** Active analysis must persist across SPA navigation and browser refresh, as long as the implementation remains lightweight.

**Implementation direction:** Use small, versioned, validated `sessionStorage` records for the active analysis metadata and SongKeyFinder token. Do not introduce a database, queue, worker, or durable server-side job system for this requirement.

The persistence guarantee covers:

- SPA route navigation;
- browser refresh while the browser session and server token remain valid.

It does not guarantee restoration after:

- browser close or session-storage clearing;
- Render restart, redeploy, or instance replacement;
- SongKeyFinder token expiry;
- provider-job expiry.

The UI must explain these limitations without silently resubmitting a job.

Previous recommended defaults retained:

- Preserve state across SPA route navigation.
- Restore after browser refresh using validated `sessionStorage`.
- Do not promise restoration after browser close, server restart, token expiry, or provider-job expiry.

### Decision 0.7 — Persistent Analysis UI placement

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** Keep the UI lightweight. Show a compact persistent-analysis indicator in the shared application shell so users can tell that an analysis is ongoing while navigating. Provide the detailed status, controls, and result view on the Analyze page.

**Implications:**

- The shared shell needs only a small status indicator, not a large permanent panel.
- The indicator should link or navigate to the Analyze page.
- Detailed progress, stop, retry, error, and result controls remain on Analyze.
- Anonymous and authenticated ongoing analyses must have truthful, distinguishable messaging.

### Decision 0.4 — Completed-result retention

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** Completed analyses disappear from the persistent-analysis UI immediately. Use a short informational Sonner toast rather than retaining a global completion card, badge, or Save surface.

### Decision 0.5 — Second-analysis behavior

**Status:** ANSWERED — PRODUCT-OWNER DECISION RECORDED

**Decision:** Keep Analyze available. If a valid YouTube URL is submitted while an analysis is active, show a plain-language confirmation offering to wait or replace the current analysis. If replacement is chosen, remove the old analysis from SongKeyFinder tracking and make the new analysis active without claiming that the provider job was cancelled.

### Decision 0.6 — Provider quota relationship

**Status:** PENDING RE-VERIFICATION

Re-verify whether the provider’s two-concurrent-job limit applies globally to SongKeyFinder’s provider credentials, per server instance, per outgoing IP, or per end user. A product rule of two per user may still conflict with a shared provider quota.

### Phase 0 exit checklist

- [x] Product decisions 0.1–0.5 answered and recorded.
- [ ] Provider quota relationship 0.6 technically re-verified.
- [ ] Recommended choices accepted or alternatives documented.
- [ ] Any server-side auth, quota, or scope changes explicitly approved.
- [ ] New approved decisions added to `docs/DECISION-LOG.md`.
- [ ] No implementation begins while a decision would materially change the architecture.

## Phase 1 — Analysis state-manager foundation

### Planned design

Move analysis state and polling out of `Analyze.tsx` into an application-level manager mounted above route pages. Suggested responsibilities:

- create, update, stop, retry, dismiss, and restore analyses;
- run independent polling loops;
- prevent duplicate polling after route remounts;
- clean up timers and abort controllers;
- expose a typed hook/context to UI components;
- enforce the approved client-side concurrency behavior.

Suggested record shape:

```ts
type ActiveAnalysis = {
  id: string;
  url: string;
  status: "submitting" | "processing" | "complete" | "failed" | "stopped";
  analysisToken?: string;
  startedAt: number;
  elapsedSeconds: number;
  result?: AnalysisResponse;
  error?: { code: string; message: string };
};
```

### Phase 1 compliance checklist

- [ ] State is no longer owned exclusively by `Analyze.tsx`.
- [ ] The approved single active-analysis policy is enforced without duplicate polling.
- [ ] A route unmount does not stop active polling.
- [ ] Remounting the Analyze page does not create duplicate polling loops.
- [ ] Stopping one analysis does not mutate another analysis.
- [ ] Abort controllers and timers are cleaned up.
- [ ] Existing single-analysis behavior remains intact.
- [ ] Focus and live-region behavior remains accessible.

## Phase 2 — Active-analysis user experience

### Required states

Each analysis must support:

- submitting;
- processing with elapsed time and truthful stage copy;
- long-running processing;
- complete result;
- low-confidence or missing optional provider fields;
- provider failure;
- rate limiting;
- expired token;
- stopped polling;
- retry;
- dismissal.

### Phase 2 compliance checklist

- [ ] The active-analysis state is visible and understandable.
- [ ] The one-active-analysis rule is understandable when replacement is attempted.
- [ ] The active analysis identifies its source.
- [ ] The active analysis has an accessible stop action.
- [ ] Results reuse the existing honest uncertainty copy.
- [ ] Saved Songs actions remain explicit and do not auto-save.
- [ ] Mobile layout is usable with two cards.
- [ ] Keyboard navigation and focus management are verified.
- [ ] Reduced-motion behavior remains acceptable.

## Phase 3 — Browser persistence and restoration

### Storage policy

If refresh restoration is approved, use versioned, tab-scoped `sessionStorage`. Store only the minimum needed to resume or explain an analysis:

- local analysis ID;
- source URL;
- SongKeyFinder analysis token;
- status metadata;
- timestamps and storage version.

Never store provider job IDs, audio, secrets, Supabase tokens, or unvalidated result data as trusted data.

### Restoration rules

- Validate every stored record with a schema.
- Remove malformed and expired records.
- Do not automatically resubmit when a token is missing or expired.
- Show a recoverable expired state and let the user start a new analysis explicitly.
- Treat browser storage as a UX convenience, not an authorization boundary.
- Document that server restart or process replacement may invalidate in-memory tokens.

### Phase 3 compliance checklist

- [ ] Storage format is versioned.
- [ ] Storage parsing has malformed, missing, expired, and future-version tests.
- [ ] Route navigation preserves state.
- [ ] Refresh behavior matches the approved decision.
- [ ] Expired-token behavior is honest and non-duplicating.
- [ ] Storage failures do not break analysis.
- [ ] Sensitive values are excluded.

## Phase 4 — Server ownership and concurrency enforcement

This phase is required only if Phase 0 approves a true per-user server-enforced limit.

### Planned server responsibilities

- Validate the Supabase bearer token using an approved server-side approach.
- Associate issued analysis tokens with the authenticated user.
- Track active analyses by user.
- Reject a third active analysis with a stable error such as `ANALYSIS_LIMIT_REACHED`.
- Release capacity when an analysis completes, fails, expires, or is stopped from SongKeyFinder’s perspective.
- Clean up abandoned records.
- Preserve the two-hour token lifetime.
- Continue hiding provider job IDs from the browser.

### Security requirements

- [ ] Anonymous and authenticated policies are explicit.
- [ ] User A cannot resolve or inspect User B’s analysis token.
- [ ] Tampered, unknown, and expired tokens remain rejected.
- [ ] Server-side enforcement cannot be bypassed by multiple tabs.
- [ ] Authorization failures use stable, non-sensitive errors.
- [ ] Logs contain no tokens, provider job IDs, audio, or unnecessary personal data.
- [ ] No service-role key is sent to the browser.

## Phase 5 — Integration hardening and release review

### Required verification

- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` passes.
- [ ] `git diff --check` passes.
- [ ] Existing Saved Songs tests pass.
- [ ] Existing Analyze tests pass.
- [ ] New concurrency tests pass.
- [ ] New persistence tests pass.
- [ ] New server ownership tests pass, if Phase 4 is approved.
- [ ] Responsive desktop and mobile review completed.
- [ ] Keyboard and screen-reader review completed.
- [ ] Provider polling/read limits are re-verified.
- [ ] Deployment timeout and in-memory-state limitations are documented.
- [ ] Product owner approves feature completion.

## Edge-case and discovery register

Record new cases here during implementation before deciding whether they require code, tests, documentation, or a scope decision.

| ID    | Date       | Observation or edge case                                                                                 | Impact                                             | Decision/action                                                                  | Status |
| ----- | ---------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------- | ------ |
| E-001 | 2026-11-25 | Server analysis tokens are stored in memory, so restart/deploy may invalidate browser-restored analyses. | Refresh restoration cannot guarantee continuity.   | Treat as an explicit limitation unless durable job state is separately approved. | Open   |
| E-002 | 2026-11-25 | Provider concurrency may be shared across all SongKeyFinder users.                                       | Two jobs per user could exceed the upstream quota. | Re-verify provider semantics before promising per-user concurrency.              | Open   |

## UX refinement notes from browser review

These notes were collected after reviewing the running feature. They are recorded for the next UI refinement slice and are not yet implemented.

### Confirmed product rule

- Keep one active analysis slot only. Do not introduce a second concurrent analysis slot.

### Completion feedback problem

The current completion feedback is too easy to miss. A generic completion toast does not make it obvious that the user can return to Analyze and inspect the finished result.

Desired behavior:

- Use a more attention-seeking but still accessible Sonner notification.
- Include a clear action such as “View result” that navigates to Analyze.
- Keep the notification short and avoid auto-saving or forced navigation.
- Make the action keyboard accessible and screen-reader understandable.
- Avoid relying only on a subtle navbar indicator after completion.

Suggested copy:

> Analysis complete — view your result on Analyze.

### Result-context problem

When the user opens Analyze after completion, the result needs stronger context. The result view should make it clear:

- which YouTube video was analyzed;
- the shortened or full YouTube link, with an external-link affordance;
- the available title, if the title is already known from the submitted source or provider response;
- that the displayed key is an estimate;
- where the explicit Save result action is located.

The product must not invent a title. If no reliable title is available, show a neutral label such as “Analyzed YouTube video” and keep the source link visible.

### Navbar badge brainstorm

A small navbar badge or exclamation marker was proposed as an alternative completion signal. It should remain a brainstorm item, not an approved requirement, because the current minimalist direction removes the persistent completion UI after the analysis finishes.

Preferred direction: use an actionable Sonner completion notification first. Reconsider a badge only if browser review shows that the notification is still too easy to miss.

### Cross-page source context requirement

When the user is on any page other than Analyze while an analysis is active, the persistent status strip should provide enough source context to identify what is being analyzed:

- show the YouTube title when it is reliably available;
- show the shortened YouTube reference URL;
- make the reference URL usable as an external link when appropriate;
- keep the link safe and restricted to the already validated YouTube source;
- use a neutral fallback such as “Analyzing YouTube video” when no reliable title is available;
- never invent, infer, or display an unverified title as fact.

This is a UI-context requirement only. It must not add a provider job request, audio fetch, or new analysis input. Reuse the existing YouTube title/oEmbed capability if it can provide the title safely and without blocking analysis.

### Next UX refinement acceptance criteria

- [ ] Completion Sonner is visually noticeable without being disruptive.
- [ ] Completion Sonner includes an accessible “View result” action to Analyze.
- [ ] The result view identifies the analyzed YouTube source.
- [ ] The cross-page active strip shows the available YouTube title and reference URL.
- [ ] A reliable title is shown when available; no title is fabricated.
- [ ] The YouTube link is visible and usable.
- [ ] Explicit Save result remains available without automatic saving.
- [ ] One active analysis slot remains enforced.
- [ ] Mobile and desktop layouts remain readable without horizontal scrolling.

## Implementation change log

Add dated entries as work progresses. Include files, reason, evidence, and whether the change affects an approved decision.

| Date       | Change                                                                                                                          | Files/area                                                                                                                                                    | Evidence                                                                                                                                                                         | Decision impact                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-25 | Created living plan before implementation.                                                                                      | `docs/features/ACTIVE-ANALYSIS-PERSISTENCE-PLAN.md`                                                                                                           | Repository inspection completed; no feature files changed.                                                                                                                       | Phase 0 remains open.                                                                                                      |
| 2026-12-01 | Completed P1 shared active-analysis types and validated browser storage boundary.                                               | `client/lib/active-analysis.ts`, `client/lib/active-analysis-storage.ts`, focused storage tests                                                               | `pnpm typecheck`; `pnpm test -- client/lib/active-analysis-storage.spec.ts` (80 tests passed); fixed-width check passed; production code stayed under the 200-line phase budget. | No UI or API behavior changed.                                                                                             |
| 2026-12-01 | Completed P2 application-level analysis manager and polling lifecycle.                                                          | `client/analysis/analysis-manager.ts`, `client/analysis/AnalysisProvider.tsx`, `client/App.tsx`, manager tests                                                | `pnpm typecheck`; focused manager/storage tests (82 tests passed); fixed-width check passed; production code stayed under the 200-line phase budget.                             | Analyze UI still uses its existing local flow until a later integration phase.                                             |
| 2026-12-01 | Completed P3A/P3B authenticated analysis ownership and one-active-slot enforcement.                                             | `server/auth/verify-user.ts`, `server/analysis/token-store.ts`, `server/routes/analyze.ts`, route tests                                                       | `pnpm typecheck`; focused server tests (83 tests passed); fixed-width check passed; P3A and P3B were committed separately under the 200-line phase rule.                         | Anonymous requests remain allowed; authenticated tokens are user-owned.                                                    |
| 2026-12-01 | Completed P4 app-shell status strip and connected Analyze to the application-level manager.                                     | `client/components/analysis/ActiveAnalysisStrip.tsx`, `client/components/layout/AppShell.tsx`, `client/pages/Analyze.tsx`, manager/auth-aware polling updates | `pnpm typecheck`; focused Analyze/app-shell tests (83 tests passed); `git diff --check`; fixed-width check passed.                                                               | Existing result and Saved Songs UI remain in place; completion/replacement refinements continue in P5.                     |
| 2026-12-01 | Completed P5 replacement confirmation, completion feedback, sign-out privacy pause/resume, and existing Save-flow preservation. | `client/pages/Analyze.tsx`, `client/analysis/AnalysisProvider.tsx`, `client/analysis/analysis-manager.ts`                                                     | `pnpm typecheck`; focused manager/Analyze/app-shell tests (83 tests passed); `git diff --check`; fixed-width check passed.                                                       | Active analysis is hidden and polling pauses on identity changes; existing explicit Saved Songs handoff remains unchanged. |
| 2026-12-02 | Completed follow-up identity visibility and authoritative elapsed-time corrections. | `client/components/auth/AuthControl.tsx`, `server/routes/analyze.ts`, `shared/api.ts`, `client/analysis/analysis-manager.ts`, `client/pages/Analyze.tsx` | `pnpm typecheck`; `pnpm test` (84 tests passed); `pnpm build`; `git diff --check`; changed-code line-width check passed; Render `/api/ping` returned successfully after `main` push. | Name/email are visible on mobile; elapsed time uses the provider-accepted `startedAt` and survives route remounts. |

## Product-owner approvals

Record approvals here rather than inferring them from implementation progress.

| Date | Approval | Scope | Evidence/reference |
| ---- | -------- | ----- | ------------------ |
|      |          |       |                    |

## Current next question

### Question 0.2

Should signed-out users be allowed to run an analysis?

Answered: yes. Signed-out users may run analyses, and the product must visibly indicate when an anonymous analysis is ongoing. It must not describe anonymous session continuity as durable per-user persistence.

### Question 0.3

Where should the Persistent Analysis UI be shown so users can see that an analysis is ongoing while they navigate through the application?

Answered: keep it lightweight with a compact indicator in the shared application shell and detailed controls on the Analyze page.

### Question 0.4

Should an active analysis be restored after the user refreshes the browser, or only preserved while navigating within the open application session?

Answered: it must be restored after browser refresh, using a lightweight validated session-storage approach.

### Question 0.5

After an analysis completes, should the result remain visible until the user dismisses it, or should it disappear automatically after the user reviews or saves it?

Answered: the persistent analysis UI is only for ongoing work and disappears when the analysis completes. If the user is currently viewing the analysis, the completion result and a small completion notice may be shown there. If the user is on another page and cannot see the completion, no completion card, badge, or lingering completion UI should appear on that other page.

The authenticated user must receive truthful completion information when the completion is visible in the relevant analysis view, but the product should not retain a completed-analysis notification in the shared shell after completion.

### Question 0.6

When an authenticated user tries to start another analysis while one persistent analysis is active, should the new Analyze action be disabled with a short explanation, or should the user be allowed to replace the active analysis?

Answered: keep the Analyze action accessible. If the submitted value is a valid YouTube URL while another analysis is active, show a short, plain-language confirmation message explaining that one analysis is already running and offering two choices: wait for it to finish, or replace it with the new song. This behavior applies to authenticated and signed-out users.

The final copy should avoid technical terms such as “concurrency,” “job,” “token,” or “session.”

### Question 0.7

If the user chooses to replace the active analysis, should the current analysis stop being tracked immediately and the new song take its place?

Answered: yes. Remove the current active analysis from SongKeyFinder’s tracked UI state immediately and replace it with the new analysis. The new analysis becomes the only active analysis for that user or browser session.

This is a client-visible replacement and stop-tracking action. It must not claim that the upstream provider job was cancelled or deleted, because the current provider integration does not guarantee that capability.

### Question 0.8

If the browser is refreshed and the saved analysis can no longer be found because its token expired or the server restarted, should the app show a short “This analysis is no longer available” message and let the user start a new one?

Answered with a conditional lightweight rule: only show the unavailable-analysis message when the application has evidence that an analysis was actively being tracked and could not be restored. If there is no known active analysis, show no message. The message should be inline or compact, not a pop-up.

Login and logout changes must not be used as the baseline for deciding whether the analysis existed. The app should track the active analysis record independently of changing authentication state. The internal expiry window may be used for validation and cleanup, but the two-hour duration must not be exposed as user-facing copy.

The recovery message may say: “This analysis is no longer available. You can start a new one.”

### Question 0.9

If a user signs out while an analysis is active, should the analysis continue and remain visible as an anonymous ongoing analysis, or should sign-out stop tracking it immediately?

Answered: treat sign-out as a privacy boundary. The analysis is bound to the authenticated account. On sign-out, stop displaying it and stop browser polling. Keep only the minimum protected local record needed to allow the same user to resume it after signing back in, if the analysis remains valid. Do not show it to another user who signs in on the same browser. Do not claim that sign-out cancelled or deleted the provider job.

Both signed-out and authenticated users must have an explicit way to save a completed analysis result. Authenticated users may save through the existing Saved Songs flow. Signed-out users may be asked to sign in, with the existing short-lived handoff preserving only the minimum result information needed to review and explicitly save it after authentication.

### Question 0.10

When a result completes, should the Save result action remain only in the detailed Analyze view, or should a Save action also appear in the lightweight shared application indicator?

Answered initially: provide the same Save result action in the lightweight shared indicator as in the detailed Analyze view. Reuse the existing button behavior and save flow rather than creating a separate save implementation.

**Superseded by the later minimalist completion decision below:** the shared persistent indicator disappears when analysis completes, so it will not remain available as a completed-result Save surface.

### Question 0.11

If an analysis finishes while the user is on another page and the completion UI disappears there, should returning to Analyze still show the completed result so the user can save it, or should the result be gone because it was not seen at completion time?

Answered: keep the experience minimalist. When analysis completes, remove the persistent-analysis UI even if the user is on another page. Show a short Sonner toast notification to indicate that the analysis completed, using the same lightweight notification pattern already used for Saved Songs actions. Do not retain a completion card, badge, or persistent Save surface in the shared application shell.

The detailed Analyze result may still be rendered when the user is already viewing that result flow, but completion must not create a persistent global analysis item.

### Question 0.12

Should the completion Sonner toast be informational only, or should it include a short action such as “View result” that takes the user to Analyze?

Answered: use an informational Sonner toast only, consistent with the existing short feedback notifications for Saved Songs actions. Do not add a navigation action or extra persistent UI to the completion toast.

### Question 0.13

While an analysis is active, should the compact shared indicator only show status and take the user to Analyze, or should it also include a Stop action directly in the shared indicator?

Answered: show status and a link to Analyze only. Keep Stop, retry, replacement, and other controls in the detailed Analyze view so the shared indicator remains lightweight.

### Question 0.14

What minimal identifying information should the active indicator show: only “Analysis in progress,” or “Analysis in progress” plus a shortened version of the submitted YouTube URL?

Answered: show the active status plus a shortened version of the submitted YouTube URL. Keep the URL display compact and do not add additional metadata unless it is already available without extra analysis or provider work.

### Question 0.15

When the user selects the active indicator, should the app navigate to Analyze and place keyboard focus on the active analysis area?

Answered: keep this lightweight. Use a normal link to Analyze and do not add custom focus behavior specifically for the indicator. Preserve the Analyze page’s existing accessibility patterns.

### Question 0.16

Should the active indicator use a compact text link in the existing navigation/header, or a separate floating element outside the existing layout?

Answered: keep navigation focused on navigation. Use a compact status strip directly below the header, separate from the navigation links and not a floating overlay. Show the active status, a shortened YouTube URL, and a link to Analyze. The strip appears only while an analysis is active and disappears when the analysis completes, stops, or is replaced.

### Question 0.17

Should the active-analysis status strip be dismissible by the user, or should it remain visible until the analysis completes, stops, or is replaced?

Answered: keep it visible while the analysis is active. Do not add a dismiss button. Remove it automatically when the analysis completes, stops, or is replaced. The strip remains a simple link to Analyze.

### Question 0.18

Should the status strip take up normal space below the header, or overlay the page content so it does not change the layout?

Answered: use normal document flow below the header with a modest, medium-height strip. It should not overlay or cover page content. This avoids unnecessary positioning, z-index, and responsive-layout complexity.

### Question 0.19

On small screens, should the status strip keep the status and shortened URL on one line where possible, or wrap them into a simple two-line layout when space is limited?

Answered: allow the status and shortened URL to wrap into a simple two-line layout on small screens. Do not force a single line or add horizontal scrolling.

### Question 0.20

Which short status wording should the strip use: “Analysis in progress” or “Analyzing your song”?

Answered: use “Analysis in progress.”

### Question 0.21

Are you comfortable with one active analysis per authenticated user while also allowing a separate provider-wide safeguard that may temporarily prevent new analyses when the shared Magic Chords limit is reached?

Answered: yes. Keep the product rule of one active analysis per authenticated user, and also enforce a separate provider-capacity safeguard. If the shared provider limit is reached, show a temporary plain-language message such as “The analysis service is busy. Please try again shortly.”

### Question 0.22

When the provider is busy, should the user be able to press a simple “Try again” action immediately, or should the app only show the message and let the user submit again manually?

Answered: do not add an immediate retry action. Tell the user that the service is busy and that they can try later or come back and submit again manually.

### Question 0.23

Should the provider-busy message appear as the normal Analyze-page error state, or as a short Sonner notification?

Answered: show it in the normal Analyze-page error state, not as a Sonner notification.

### Question 0.24

For this provider-busy error state, should the existing “Try again” button remain available as a manual action, or should the error show only the message and require the user to submit again later?

Answered: show the message only. Do not show a retry button for the provider-busy state. The user can return later and submit again manually.

### Question 0.25

Should a provider-busy response affect only the new submission, while any already-active analysis continues normally?

Answered: yes. A provider-busy response affects only the new submission. Any already-active analysis continues normally and must not be interrupted by the failed new request.

### Question 0.26

Should the provider-busy condition reuse the existing `RATE_LIMITED` error code, or should the API introduce a separate stable error code for provider capacity?

Answered with a minimality rule: reuse the existing behavior when the condition is semantically the same; introduce a separate error code only when the condition is genuinely different and needs different handling. The implementation should make that distinction from the existing provider contract without requiring another product decision unless it materially changes scope or user behavior.

## Phase 0 user-decision checkpoint

The product-owner question loop is complete for the lightweight feature direction. No additional product questions should be added unless implementation reveals a material scope, security, cost, or user-behavior decision.

Remaining Phase 0 work is technical verification and compliance recording:

- verify the provider’s current concurrency and rate-limit semantics;
- verify the approved authenticated ownership approach in Express;
- ensure anonymous behavior does not weaken authenticated ownership;
- reconcile the in-memory token lifetime with browser-refresh restoration;
- record any material technical decision in `docs/DECISION-LOG.md`;
- update this document with implementation evidence before Phase 0 is marked fully complete.

## Result-loss guard and Analyze Smart fill

The completed result remains in the application manager while the user is on the
Analyze flow, but a completed unsaved result is intentionally treated as
discardable if the user leaves, refreshes, closes the tab, or chooses Analyze
another. The application now warns in plain language before those actions:

> If you leave this page, you will lose this analysis result. Save it first if you want to keep it.

The warning is cleared after the existing Save key flow succeeds. The Analyze
result save form also reuses the existing Saved Songs Smart fill behavior: it
reads the YouTube oEmbed metadata and fills the song title, with confirmation
before replacing a title the user already entered.

Verification recorded for this refinement:

- `pnpm typecheck` passed.
- `pnpm test` passed: 83 tests.
- `git diff --check` passed.

## Follow-up: account identity and authoritative elapsed time

### Phase A — signed-in identity visibility

- [x] Show the signed-in user's display name and email in the account control.
- [x] Keep both values visible and readable in desktop and mobile layouts.
- [x] Preserve sign-in, sign-out, access-denied, and loading behavior.

### Phase B — authoritative analysis timer

- [x] Record `startedAt` on the server immediately after the provider accepts the job.
- [x] Return that timestamp with the analysis submission response.
- [x] Persist and restore the timestamp with the active analysis record.
- [x] Calculate elapsed time from `Date.now() - startedAt`, not page mount time.
- [x] Verify that route changes and refresh do not reset the displayed counter.

### Follow-up acceptance criteria

- [x] A signed-in user can see the expected name and email on desktop and mobile.
- [x] The processing counter begins at the provider-accepted job start and continues across routes.
- [x] No new framework, service, queue, or dependency is introduced.
- [x] Changed code remains human-readable and is checked for excessive line width.
- [x] Relevant checks pass before merge and Render deployment.
