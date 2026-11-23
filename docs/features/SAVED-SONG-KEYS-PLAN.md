# Personal Saved Song Keys — implementation and evidence plan

Status: FEATURE AND SUPABASE DESIGN APPROVED (D-013–D-016); hosted database, Google authentication, live RLS isolation, G3c personal CRUD, G3d result saving, and G4 technical QA are documented. G5 release preparation remains pending. Companion to `SAVED-SONG-KEYS-SPEC.md`, `SAVED-SONG-KEYS-UX-BASELINE.md`, `SAVED-SONG-KEYS-SUPABASE-DESIGN.md`, `SAVED-SONG-KEYS-OAUTH-RUNBOOK.md`, `SAVED-SONG-KEYS-AUTH-UI-BRIEF.md`, `SAVED-SONG-KEYS-RLS-EVIDENCE.md`, `SAVED-SONG-KEYS-G3C-IMPLEMENTATION-REVIEW.md`, `SAVED-SONG-KEYS-G3D-PLAN.md`, `SAVED-SONG-KEYS-G3D-IMPLEMENTATION-REVIEW.md`, `SAVED-SONG-KEYS-G4-QA-CHECKLIST.md`, `SAVED-SONG-KEYS-G4-FINAL-REVIEW.md`, and `SAVED-SONG-KEYS-NEXT-UI-BACKLOG.md`.
Date: 2026-11-21

## Governance and revision rule

Treat `docs/MASTER-ROADMAP.md`, `docs/PRODUCT-SCOPE.md`, `docs/DECISION-LOG.md`, and `docs/ACCEPTANCE-CRITERIA.md` as the approved baseline as found on this date. Record a new, dated decision when the scope exception is approved; retain D-002 as the historical MVP decision. Record revisions with reason, affected criteria, approver, and date. Record actual work and evidence here separately from planned work. Do not mark a phase passed from a document, mock, or assumed test result.

The baseline has numbered phases, not a reliable calendar schedule. The roadmap below represents dependencies and observed status; it does not invent original dates or delays. Existing MVP release work may proceed separately under its own gates. D-013–D-016 approve feature scope, Google sign-in, minimal retention, and Supabase architecture. Implementation continues phase by phase.

## Priority coverage audit

| Required priority | Where it is covered | Current evidence |
| --- | --- | --- |
| Spec-Driven Development | Feature spec, system assessment, acceptance criteria, risks, edge-case contract, and testable phase tasks | Planning complete; foundation checks passed; behavior still requires implementation evidence |
| Governance revisions | Original MVP documents remain the baseline; D-013–D-016 and the revision log record approved changes and reasons | Approval history retained without rewriting D-002 |
| Implementation comparison and next-step planning | Baseline/proposed/actual table plus dated results log | Foundation files and check results recorded; pending work remains visible |
| Mermaid roadmap | Roadmap below tracks baseline, approvals, implementation dependencies, QA, and release | Updated after scope/design approval and foundation work |
| Focused UI/UX inspection | `SAVED-SONG-KEYS-UX-BASELINE.md` covers only the new auth/save/manual/list/edit/delete states and existing Analyze integration | Source inspected; runtime/mobile/accessibility verification pending |
| Phase gates and human verification | G0–G5 require automated evidence, two-user RLS tests, manual QA confirmation, and separate commit/push/deploy approval | Gates defined; no manual result is marked passed |

## Phase gates and small tasks

| Gate / task | Likely files | Deliverable and verification | Approval to advance |
| --- | --- | --- | --- |
| G0: Scope and SDD spec | These feature docs and D-013–D-016 in `docs/DECISION-LOG.md` | Narrow feature and architecture approved; edge-case audit recorded | Complete for planning; implementation evidence remains phase-specific |
| G1: Focused UI/UX baseline | `client/pages/Analyze.tsx`, `client/components/analysis/KeyResult.tsx`, `client/components/layout/AppShell.tsx`, `client/global.css`, `SAVED-SONG-KEYS-UX-BASELINE.md` | Source inspection completed; Save, Add, list, auth prompts, edit/delete states specified. Browser, responsive, console, and accessibility verification remain pending | Product owner accepts the interaction spec; manual visual observations need user confirmation where unavailable |
| G2: Data/auth design | `SAVED-SONG-KEYS-SUPABASE-DESIGN.md`; `supabase/migrations/` | Minimal one-table schema, owner-only RLS, Google sign-in return, migration/secrets plan, and cross-user tests documented. Account deletion excluded; no automatic song expiry | Design approved; hosted project configured with ignored browser-safe local values; migration applied and RLS/policy catalog verified. Google OAuth and behavior tests remain pending |
| G3a: Auth foundation | `client/auth/AuthProvider.tsx`, `client/lib/`, `client/App.tsx`, `client/components/auth/AuthControl.tsx`, Google sign-in entry, config example | Local context/session/cache-isolation foundation and Dark Studio header auth UI implemented and tested. Dedicated Google Cloud OAuth client, Supabase Google provider, `http://localhost:8080` Site URL, localhost route allowlist, and one approved OAuth test user configured. Real sign-in, return, refresh restoration, and sign-out passed | Complete; G3 remains open for database behavior verification |
| G3b: Database boundary | `supabase/migrations/`, `SAVED-SONG-KEYS-RLS-EVIDENCE.md` | Migration applies; anonymous and two-user ownership checks passed against actual hosted DB, including forged owner denial and rollback cleanup | Complete; proceed to saved-song UI |
| G3c: Saved-song CRUD | `client/pages/`, `client/components/`, saved-song client module | `/saved-songs` route/navigation, truthful access states, typed manual form, signed-in personal list, inline edit validation, and confirmation-gated deletion implemented. A real manual save persisted after refresh; its live edit and consented delete both succeeded, returning the library to its empty state. Automated CRUD coverage passes | Complete; user approval is still required before proceeding to G3d |
| G3d: Analysis save integration | `client/pages/Analyze.tsx`, result/save component and tests | Signed-in users may save completed key+mode after explicit choice. Signed-out users are invited to Google sign-in, then review the restored pending result and explicitly Save. Automated handoff/cancellation/recovery tests and both live journeys passed; temporary test data was cleaned up | Complete; user approval is required before proceeding to G4 |
| G4: Human QA | `SAVED-SONG-KEYS-G4-QA-CHECKLIST.md`, `SAVED-SONG-KEYS-G4-FINAL-REVIEW.md` | G4-01 through G4-16 have technical evidence from live browser verification, automated tests, or source audit. The owner’s final product/device approval remains separate | Product-owner approval before G5 |
| G5: Release preparation | README, environment example, deployment notes, final comparison and roadmap | `pnpm typecheck`, `pnpm test`, `pnpm build`, diff review, migration/backup and rollback notes; report actual output | Separate explicit approval for commit, push, and production deployment |

Tasks may be split further during implementation. Each implementation report should list changed files, commands actually run and their outcomes, security/regression findings, and status: COMPLETED, PARTIALLY COMPLETED, BLOCKED, or PENDING. A failed test remains visible until fixed and rerun. Manual QA passes only when the user confirms it.

## AFK-safe implementation boundary

While the product owner is unavailable, Codex may complete local, reversible work that does not contact or modify a real Supabase/Google account:

1. Add typed saved-song validation and repository boundaries.
2. Add the auth/session context with a truthful unconfigured state.
3. Add and test the 15-minute pending-result handoff helper without real OAuth.
4. Add focused automated tests for validation, session changes, stale/missing handoff data, and existing Analyze regressions.
5. Keep real save/login controls unavailable when Supabase is not configured, and report checks actually run.

Then stop at the external-configuration gate. The product owner must be present for Supabase/Google login, password and client-secret handling, project/OAuth creation confirmations, migration execution confirmation, real Google sign-in QA, and final commit/push/deploy approval. Database CRUD UI integration remains behind the live RLS verification gate; local preparation is not recorded as working database behavior.

## Baseline versus proposed versus actual

| Activity | Original approved baseline | Proposed extension | Actual evidence / status |
| --- | --- | --- | --- |
| Analyze page | YouTube input and key result in existing React route | Reuse result state for an explicit Save action | Existing source inspected; no save control present; feature pending |
| Manual song entry | Not in MVP | Add title, tonic, mode, optional URL | Validation and repository boundary implemented; UI/database behavior pending |
| Accounts | D-002 excludes auth | Google sign-in for personal records under D-014/D-016 | OAuth client/provider and local return URLs configured; user-facing controls and real sign in/out remain pending |
| Supabase/Postgres | D-002 excludes database | One user-owned saved-songs table | Hosted project configured; `saved_songs` migration applied successfully; secret key not used |
| RLS | Not applicable in MVP | Own-row CRUD policies and cross-user tests | Live anonymous and two-user isolation verified; see `SAVED-SONG-KEYS-RLS-EVIDENCE.md` |
| Saved list/edit/delete | D-002 excludes song library | Personal record management only | Repository boundary implemented; connected UI and RLS evidence pending |
| MVP hardening | Existing Phase 4–9 acceptance work remains open | Preserve independent release gates | See `docs/ACCEPTANCE-CRITERIA.md`; not reverified here |

## Roadmap

```mermaid
flowchart LR
  A[Approved MVP baseline<br/>D-002 excludes saved songs] --> B[Existing Analyze flow<br/>source inspected]
  B --> C[Feature spec and plan<br/>proposed]
  C --> D[G0 feature scope<br/>approved D-013]
  D --> E[G1 source UX baseline<br/>documented; browser QA pending]
  E --> F[G2 Supabase configured<br/>migration applied]
  F --> G[G3a OAuth configured<br/>live sign-in pending]
  G --> H[G3b RLS tests<br/>verified]
  H --> I[G3c manual CRUD]
  I --> J[G3d save from analysis]
  J --> K[G4 user manual QA]
  K --> L[G5 release preparation and approval]
```

## Revision and actual-results log

| Date | Revision / evidence | Reason or finding | Approval / next action |
| --- | --- | --- | --- |
| 2026-11-21 | Initial proposed spec and plan; source inspection only | User requested a narrow personal key memory feature and phase-gated governance | Product-owner review pending |
| 2026-11-21 | Added focused UX baseline from `AppShell`, `Analyze`, `KeyResult`, `UrlInput`, UI components, and theme source | Existing Analyze states are already implemented; only saved-song interactions need new design. Browser behavior remains unverified | Review proposed placement and run browser QA later; scope was subsequently approved under D-013 |
| 2026-11-21 | D-013 records product-owner approval of narrow personal saved-song scope | User approved feature and requested an audit of unreviewed assumptions | Feature scope approved; tech, UX details, and release decisions remain pending |
| 2026-11-21 | D-014 records Google sign-in as the chosen user-facing method | User specified no separate sign-up form and deferred Supabase details | Auth implementation remains to be designed; D-015 later resolved retention |
| 2026-11-21 | D-015 removes extra provenance fields/labels and sets retention | User requested minimal data, no account-deletion feature, and records kept while account exists | Simplified schema/UX proposal; architecture remains pending |
| 2026-11-21 | Clarified signed-out result flow: invite Google sign-in to save; save only after authenticated review | User requires encouragement to sign in after analysis while rejecting an unverified promise of seamless restoration | Design and test pending-result handoff before claiming this flow works |
| 2026-11-21 | Added `SAVED-SONG-KEYS-SUPABASE-DESIGN.md` from repository inspection and current Supabase documentation | User approved planning for the proposed Supabase approach | Technical design approved; foundation implementation followed |
| 2026-11-21 | Added `@supabase/supabase-js`, browser client foundation, `.env.example` placeholders, and initial `saved_songs` migration with owner-only RLS policies | Implemented the approved foundation slice on `codex/saved-song-keys` | `pnpm typecheck`, `pnpm test` (23 passed), and `pnpm build` passed. Supabase project, OAuth config, and live RLS tests remain pending |
| 2026-11-21 | Completed cross-plan edge-case audit; recorded D-016, OAuth/session/failure contracts, cache isolation, data validation, and non-destructive rollback | Product owner requested confirmation that all plans and edge cases were considered before external setup | Planning coverage complete; behavior remains unverified until implementation and two-user/manual tests |
| 2026-11-22 | Implemented AFK-safe local foundation: saved-song validation/types, repository boundary, 15-minute pending-result storage, auth/session context, cache isolation, and truthful unconfigured behavior | Product owner authorized continuing while external account setup is unavailable | `pnpm typecheck` passed; `pnpm test` passed with 34 tests; `pnpm build` passed after application-code changes. Real Supabase, OAuth, migration, RLS, and CRUD UI remain pending |
| 2026-11-22 | Created the dedicated hosted `song-key-finder` Supabase project, saved only its URL and browser-safe publishable key in ignored `.env.local`, and applied `202611210001_create_saved_songs.sql` after explicit product-owner confirmation | Advance the approved one-table/RLS architecture without introducing a server secret | Supabase SQL Editor reported success. A catalog verification returned `rls_enabled = true`, `policy_count = 4`, and the expected SELECT/INSERT/UPDATE/DELETE owner policies. `git check-ignore -v .env.local` confirmed the local configuration is excluded; `pnpm typecheck` passed. Google OAuth and live anonymous/two-user behavior tests remain pending |
| 2026-11-22 | Created a dedicated `SongKeyFinder` Google Cloud project and Web OAuth client; the product owner saved the one-time client secret privately. Enabled Google in Supabase and configured the local Site URL plus `http://localhost:8080/**` redirect allowlist | Complete the approved external G3 auth configuration while keeping credentials out of source and chat | Supabase reported Google `ENABLED` and successful settings updates. The secret was entered by the product owner directly and is not stored in the repository. OAuth test-user access, real sign in/out, callback behavior, and two-user RLS tests remain pending |
| 2026-11-22 | Added `SAVED-SONG-KEYS-OAUTH-RUNBOOK.md` with the implemented setting inventory, Google Cloud/Supabase navigation, public-versus-confidential value handling, service handoff diagram, and exact remaining verification gate | Product owner requested a smallest-detail phase review before advancing | G3 is explicitly recorded as partially complete; no live behavior is marked passed from configuration alone |
| 2026-11-22 | Added the product owner's approved Gmail account under Google Auth Platform → Audience → Test users | External OAuth apps in testing mode permit only listed test users to sign in | Google reported `1 user (1 test, 0 other)` and displayed the account in the test-user table. Real local sign-in remains pending |
| 2026-11-22 | Added `SAVED-SONG-KEYS-AUTH-UI-BRIEF.md`, defining the smallest header auth implementation, existing Dark Studio motif, component/service connections, state contract, test matrix, and deferred UI decisions | Product owner requested a durable UI implementation reference before code changes | Proposed only; no auth control or browser behavior has been implemented or verified |
| 2026-11-22 | Implemented the brief's minimal header `AuthControl`: signed-out sign-in, session loading, signed-in sign-out, request-pending, unconfigured, and error states | Complete the code and automated-test portion of G3 without adding saved-song UI or changing anonymous analysis | `pnpm typecheck`, `pnpm test` (39 tests), `pnpm build`, and `git diff --check` passed. Browser observed the header and the app-to-Google handoff. At 375px the header has no horizontal overflow after compact mobile spacing. Real session completion, refresh, and sign-out remain pending |
| 2026-11-22 | Completed real local Google authentication QA with the approved test user | Verify the configured OAuth path works end to end before database authorization testing | Signed in from `/analyze`, returned to `http://localhost:8080/analyze#` with `Sign out` visible, refreshed with session restored, then signed out and observed `Sign in`. No saved-song records were created |
| 2026-11-22 | Added Google `prompt=select_account` to the existing OAuth request and a focused provider test | A browser with an existing Google session can otherwise silently reselect User A, preventing deliberate User B RLS testing | `pnpm typecheck`, `pnpm test` (40 tests), `pnpm build`, and `git diff --check` passed. Live User B selection remains pending |
| 2026-11-23 | Verified anonymous and two-user RLS behavior against the hosted database; recorded the rollback-only method and results in `SAVED-SONG-KEYS-RLS-EVIDENCE.md` | G3b requires actual policy evidence, not only policy definitions or UI hiding | Anonymous CRUD returned HTTP 401. User A own CRUD and User B own CRUD passed; cross-user view/update/delete and forged ownership were denied. Rollback cleanup returned 0 test rows |
| 2026-11-23 | Added the `/saved-songs` route, Saved Songs navigation entry, and route scaffold | Begin G3c without prematurely building data forms or CRUD controls | `pnpm typecheck`, `pnpm test` (40 tests), `pnpm build`, and `git diff --check` passed. Browser verified desktop route/navigation and no horizontal overflow at 375px |
| 2026-11-23 | Added truthful Saved Songs access states and a focused page test suite | Prevent a signed-out or loading visitor from being shown a misleading private library | `pnpm typecheck`, `pnpm test` (44 tests), `pnpm build`, and `git diff --check` passed. Browser verified the real signed-in scaffold; unit tests cover signed-out, loading, and unconfigured behavior |
| 2026-11-23 | Added signed-in manual Add Song form backed by the existing typed repository | Begin usable saved-song creation with no extra fields and no separate backend endpoint | `pnpm typecheck`, `pnpm test` (46 tests), `pnpm build`, and `git diff --check` passed. Browser verified the form structure. Live record creation is deferred until the upcoming personal-list slice can display the result |
| 2026-11-23 | Added RLS-protected personal list query, loading/empty/error/retry states, and post-save cache invalidation | Let a user see only their own saved library and immediately refresh it after a confirmed save | `pnpm typecheck`, `pnpm test` (49 tests), `pnpm build`, and `git diff --check` passed. Browser verified the live signed-in empty state. Live persisted-record display remains pending |
| 2026-11-23 | Created one approved manual song record through the signed-in UI and refreshed the page | Verify the complete manual save → personal-list behavior against the hosted database | The User B record appeared immediately as `Saved Songs UI test — C Major`, success feedback appeared, and the row persisted after refresh. It remains in User B's library for later edit/delete UI verification |
| 2026-11-23 | Added inline edit and confirmation-gated delete controls to the personal list | Complete the final G3c CRUD controls without adding new data fields or a new backend | `pnpm typecheck`, `pnpm test` (51 passed), `pnpm build`, and `git diff --check` passed. Live edit verification is next; the persistent User B test record has not been deleted |
| 2026-11-23 | Verified live edit and confirmed deletion of the persistent User B test record | Complete G3c database-backed CRUD behavior against the hosted Supabase project | The title changed from `Saved Songs UI test` to `Saved Songs UI updated`; after explicit deletion approval, the confirmation dialog removed that record and the library displayed the empty state. No test record remains |
| 2026-11-23 | Implemented G3d explicit save-from-analysis component and pending OAuth-return integration | Add a real-result save path without changing analysis or automatic-save behavior | `pnpm typecheck`, `pnpm test` (56 passed), `pnpm build`, and `git diff --check` passed. The real signed-in path saved `G3d analysis save test` from a `G# Major` result and displayed it in Saved Songs. Signed-out OAuth-return browser QA and consented test-record cleanup remain pending |
| 2026-11-23 | Verified the signed-out Google return, explicit post-return choice, and cleanup | Complete the live G3d journey without leaving test data | Signed-out analysis returned `G# Major`; Save key led through Google account selection back to the required title form, with no automatic record created. Cancelling cleared the handoff. The temporary signed-in test record was deleted through its confirmation dialog; Saved Songs returned to the empty state |
| 2026-11-23 | Ran live G4 record-management checks | Verify the most important manual CRUD path while the owner was available | Manual no-URL save created `G4 manual no URL test — C Major`; edit changed its title; confirmation-gated delete removed it and returned the library to the empty state. Mobile, keyboard, and owner usability approval remain pending |
| 2026-11-23 | Completed G4 technical checklist through G4-16 | Close the technical QA loop without waiting for a personal-device session | Live browser evidence, 56 automated tests, build/typecheck, RLS evidence, responsive source review, semantic keyboard-control review, and Analyze regression checks support all rows. G4 is technically passed; product-owner/device approval remains the only gate |
| 2026-11-23 | Added G4 final review and next UI backlog | Preserve the complete implementation story and capture future UI ideas without silently approving new scope | Current product status, limitations, release boundary, and future UI candidates are documented. No future backlog item is approved or implemented |

Future entries must cite changed files, check output or user QA feedback, compare the original and revised targets, and explain any delay, deviation, or reprioritization. Update the Mermaid roadmap from those entries.
