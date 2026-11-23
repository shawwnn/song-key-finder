# Saved Song Keys — G3 authentication UI brief

Date: 2026-11-22
Status: IMPLEMENTED, AUTOMATED-VERIFIED, AND LIVE GOOGLE QA PASSED

This document is the reusable reference for the smallest authentication interface needed before saved-song screens are built. The control is implemented and automated-verified; it still requires real Google sign-in, refresh, and sign-out QA.

Related references:

- `SAVED-SONG-KEYS-SPEC.md` — product behavior and acceptance criteria.
- `SAVED-SONG-KEYS-SUPABASE-DESIGN.md` — data and RLS design.
- `SAVED-SONG-KEYS-OAUTH-RUNBOOK.md` — external configuration, service navigation, and callback flow.
- `SAVED-SONG-KEYS-UX-BASELINE.md` — focused UX observations and open placement decisions.

## Objective and boundary

Add one small, accessible authentication control to the existing application shell.

It must:

- Start Google sign-in for a signed-out visitor.
- Show a truthful in-progress state while the redirect starts.
- Show a signed-in state and permit sign-out.
- Keep Analyze available to everyone, regardless of authentication state.
- Preserve the existing dark-studio visual identity.
- Handle unconfigured and request-error states without pretending sign-in worked.

It must not yet:

- Add a user profile page, avatar menu, registration form, account deletion, or account settings.
- Add saved-song routes, list, editor, or a Save button on analysis results.
- Persist any additional profile fields.
- Alter existing analysis requests or Express endpoints.

## Existing UI baseline

The current layout has a single sticky header in `client/components/layout/AppShell.tsx`:

- Left: the `SongKeyFinder` brand mark and home link.
- Right: one primary navigation item, `Analyze`.
- Header style: `h-16`, restrained bottom border, translucent background, and backdrop blur.
- Responsive structure: one row at all current breakpoints with `px-5` / `sm:px-8` gutters.
- Accessibility baseline: semantic `<header>` and `<nav>`, visible focus ring, a skip link, and keyboard-ready navigation.

The already-installed `AuthProvider` wraps the router in `client/App.tsx`. It exposes `status`, `user`, `signInWithGoogle`, and `signOut`; it also clears `saved-songs` query cache data when the signed-in user changes.

## Core visual motif

The authentication control must feel like another instrument in the existing **Dark Studio** interface, not like a separate Supabase or Google widget.

| Existing motif | Authentication UI translation |
| --- | --- |
| Quiet dark canvas, bordered surfaces, and limited primary-color use | Use the existing `Button` variants; reserve primary styling for the intentional sign-in action, not every account state |
| Compact typography and clear hierarchy | Use a short label: `Sign in` or `Sign out`; do not display a full email in the header by default |
| Small purposeful interactions | One header control, no new sidebar, modal, or account dashboard |
| Subtle motion and feedback | Disabled state while redirect begins; a compact inline error below/near the header control if redirect initiation fails |
| Musical precision, not decoration | Prefer the existing Lucide `LogIn`, `LogOut`, or small user indicator only if it clarifies meaning; no new illustrations, gradients, or provider branding |
| Responsive restraint | Header content must remain usable at a narrow mobile width; text may stay short, and no control may overlap the Analyze link |

Google sign-in is the implementation mechanism, not a new visual identity. The UI should not use Google’s multicolor logo unless a later product decision requests provider branding.

## Recommended placement and interaction

Recommended placement: inside the existing `<nav aria-label="Primary">`, after the `Analyze` link.

Desktop order:

```text
[SongKeyFinder]                                      [Analyze] [Sign in]
```

Mobile order stays the same, with compact labels and existing header gutters:

```text
[SongKeyFinder]                             [Analyze] [Sign in]
```

This recommendation is deliberately reversible. Moving the control later—for example into a future saved-songs route or an account menu—does not change the auth provider, Supabase configuration, or RLS model.

## State contract

| Auth status | Visible control | Enabled behavior | User feedback |
| --- | --- | --- | --- |
| `unconfigured` | No sign-in promise; optionally a muted `Sign-in unavailable` text | No OAuth request | Analyze remains normal; no broken button |
| `loading` | Compact disabled status such as `Checking session…` | Disabled | Does not imply the visitor is signed in or out until session restoration finishes |
| `signedOut` | `Sign in` button with optional `LogIn` icon | Calls `signInWithGoogle(current intended route)` | Disable immediately while the browser redirect begins; show a concise retry error only if initiation fails |
| signing-in request pending | Disabled `Signing in…` button | Prevent duplicate clicks | Browser normally leaves for Google; local error returns control to signed-out state |
| `signedIn` | `Sign out` button with optional `LogOut` icon | Calls `signOut` | Disable while sign-out finishes; error leaves session state intact and explains retry |

Initial G3 auth UI should use the current page as the return path, but never construct or accept an arbitrary external URL. `AuthProvider` already builds a same-origin URL with `new URL(returnPath, window.location.origin)`; implementation should pass a known path only.

## Pieces and how they connect

```mermaid
flowchart LR
  S[AppShell Header] --> C[AuthControl component]
  C --> H[useAuth hook]
  H --> P[AuthProvider]
  P --> SC[Supabase browser client]
  SC --> SA[Supabase Auth]
  SA --> G[Google OAuth]
  G --> SA
  SA --> SC
  SC --> P
  P --> C

  P -. clears user-scoped cache on identity change .-> QC[TanStack Query client]
```

| Piece | Existing responsibility | G3 UI responsibility |
| --- | --- | --- |
| `client/App.tsx` | Supplies Query Client and `AuthProvider` around routes | No structural change expected |
| `client/auth/AuthProvider.tsx` | Restores session, observes auth changes, starts Google OAuth, signs out, clears user cache | Reuse as-is unless a concrete test reveals a defect |
| `client/lib/supabase.ts` | Creates browser client only when public environment values exist | Reuse as-is; no secret key belongs here |
| `client/components/layout/AppShell.tsx` | Owns header/navigation and current visual motif | Add the smallest header auth control or render a focused extracted component |
| proposed `client/components/auth/AuthControl.tsx` | New presentation component | Holds temporary button/error state; calls `useAuth`; contains no database CRUD |
| Google Cloud | Identifies the OAuth web client | Redirects Google result only to Supabase callback |
| Supabase Auth | Exchanges OAuth result and manages session | Returns browser only to allowlisted SongKeyFinder URLs |

## Minimal implementation tasks

1. Inspect the rendered header at desktop and mobile widths before editing.
2. Add `AuthControl` in `client/components/auth/` if it keeps `AppShell` focused; otherwise keep a very small control in `AppShell`.
3. Use the project `Button`, `cn`, focus-ring convention, and a Lucide icon only when helpful.
4. Use `useAuth()` for all state and actions. Do not query Supabase directly from the header.
5. Keep an action-local `isSubmitting` state so duplicate clicks cannot open multiple OAuth requests.
6. Pass a known local route to `signInWithGoogle`; initially this should preserve the current page where practical.
7. Add focused tests for each state and action result.
8. Run `pnpm typecheck`, `pnpm test`, `pnpm build`, and browser QA.

## Test and acceptance matrix

| Scenario | Expected result | Verification |
| --- | --- | --- |
| No public Supabase configuration | No misleading working sign-in action | Unit test |
| Session restoring | Disabled status/control and no incorrect signed-out flash | Unit test |
| Signed out | Sign-in starts OAuth with an allowlisted same-origin return URL | Unit test + manual browser test |
| OAuth start fails | Concise error and retryable button; no false success | Unit test |
| Signed in | Sign-out is visible; no email/address is unnecessarily exposed | Unit test + manual browser test |
| Sign out fails | Signed-in state remains and retry feedback appears | Unit test |
| Successful sign-out | Session ends and `saved-songs` query data is cleared | Existing provider test + manual browser test |
| Anonymous visitor | Analyze remains fully usable | Existing Analyze regression test + manual browser test |
| Mobile header | Brand, Analyze, and auth control neither overlap nor trap keyboard focus | Browser QA at narrow width |
| Keyboard user | Tab order is logical; every action has visible focus and an accessible name | Browser QA |

## Human verification gate

After implementation, run `pnpm dev` and use the approved Google OAuth test user to verify:

1. The app loads at `http://localhost:8080`.
2. Analyze still works while signed out.
3. `Sign in` redirects to Google and returns to the intended local route.
4. A refresh restores the signed-in state.
5. `Sign out` returns the header to signed out and clears private state.
6. The header remains usable on desktop and mobile.

The user handles any Google consent screen, account selection, or MFA. Do not mark these checks passed until they are observed and confirmed.

## Decisions intentionally deferred

- Final label choice: `Sign in` versus `Sign in with Google`.
- Whether to show a small signed-in identity indicator later.
- Whether the future Saved Songs route adds a secondary account control.
- Production domain, HTTPS URL configuration, OAuth publishing, and deployment.

These are UI/product refinements; they do not affect the approved database or ownership model.

## Actual implementation evidence

Implemented files:

- `client/components/auth/AuthControl.tsx`
- `client/components/auth/AuthControl.spec.tsx`
- `client/components/layout/AppShell.tsx`

The header renders the control beside `Analyze`. It reuses the existing `Button`, existing Dark Studio theme tokens, React Router's current local path, and the existing `AuthProvider`; it creates no new API endpoint or Supabase client.

Automated checks run on 2026-11-22:

- `pnpm typecheck` — passed.
- `pnpm test` — passed: 10 files, 39 tests.
- `pnpm build` — passed.
- `git diff --check` — passed.

Browser evidence observed before the manual Google-account step:

- `http://localhost:8080/analyze` displayed the Sign in control beside Analyze.
- Anonymous Analyze remained available.
- Sign in reached Google's account chooser through Supabase and requested return to the local `/analyze` route.
- At a 375px viewport, the header fits without horizontal overflow or label wrapping after compact mobile spacing was applied.

Manual QA on 2026-11-22 completed with the approved Google OAuth test user: sign-in from `/analyze` returned to SongKeyFinder with `Sign out` visible; a refresh restored that state; sign-out returned the header to `Sign in`. No saved-song record was created during auth verification.
