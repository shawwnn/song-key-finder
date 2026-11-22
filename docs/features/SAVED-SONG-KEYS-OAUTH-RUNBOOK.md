# Saved Song Keys — Google OAuth setup and navigation runbook

Date: 2026-11-22
Status: CONFIGURATION COMPLETE; LIVE SIGN-IN AND SECURITY TESTS PENDING

This runbook records the actual Google Cloud, Supabase, and local application configuration for the saved-song feature. It contains no client secret, database password, OAuth token, or private key.

## What is complete and what is not

| Area | Actual status | Evidence or remaining check |
| --- | --- | --- |
| Dedicated Google Cloud project | Complete | Project name `SongKeyFinder`; project ID `songkeyfinder-515502` |
| Google OAuth consent configuration | Complete | App name, external testing audience, support email, developer contact, and Google API Services User Data Policy acceptance configured |
| Google Web OAuth client | Complete | Client name `SongKeyFinder Web`; localhost origin and Supabase callback configured; AI-agent access disabled |
| Confidential Google client secret | Complete, owner-managed | Product owner saved it privately and entered it directly into Supabase; it is not in chat, source, or repository documentation |
| Supabase Google provider | Complete | Dashboard reported Google `ENABLED` and `Successfully updated settings` |
| Supabase local return URLs | Complete | Site URL and localhost route allowlist saved successfully |
| Google OAuth test-user access | Pending | Add the intended Gmail test account under Google Auth Platform → Audience before testing while the app is in external testing mode |
| Real local sign-in, callback, session restore, and sign-out | Pending | Requires a user-facing sign-in control and a manual browser test on `http://localhost:8080` |
| Anonymous and two-user RLS behavior | Pending | Must verify own-row success and anonymous/cross-user denial against the hosted database |
| Production URLs and OAuth publication | Not started | Requires separate hosting and production-release approval |

G3 is therefore **partially complete**, not passed. Configuration is complete; behavior and security evidence are not.

## Where to find each service

### Google Cloud: app identity and OAuth credential

1. Open Google Cloud Console.
2. Select the `SongKeyFinder` project from the project selector.
3. Open **Google Auth Platform**.
4. Use these pages:
   - **Branding**: app identity and user-support information.
   - **Audience**: external/testing status and test users.
   - **Clients**: the `SongKeyFinder Web` OAuth client, origins, and redirect URI.
   - **Data Access**: OAuth scopes. No extra Google API scopes are planned for simple identity sign-in.

Configured Google values:

| Setting | Value or state | Why |
| --- | --- | --- |
| Google Cloud project | `SongKeyFinder` (`songkeyfinder-515502`) | Keeps this app separate from unrelated projects |
| App name | `SongKeyFinder` | Name shown during Google consent |
| Audience | External, testing mode | Allows approved Google test users during development |
| Support/developer contact | Product owner's approved Gmail address | Google/user contact for the OAuth app; do not duplicate the address in repository docs |
| OAuth client name | `SongKeyFinder Web` | Identifies the web client in Google Cloud |
| Application type | Web application | Supabase handles the server-side OAuth callback |
| Authorized JavaScript origin | `http://localhost:8080` | Local React/Express application origin |
| Authorized redirect URI | `https://dgcjxjxblvchynlkdhpw.supabase.co/auth/v1/callback` | Google returns the authorization result to Supabase Auth |
| AI-powered agent client option | Off | Not required for Google identity sign-in |
| Client ID | Public identifier; stored only in provider configuration | Identifies the OAuth client; not a password |
| Client secret | Confidential; owner-managed | Used by Supabase for the OAuth exchange; never place it in React, a `VITE_` variable, Git, chat, or screenshots |

Google currently documents the client secret as a one-time display at client creation. If it is lost or exposed, create/rotate a client secret and update the Supabase provider configuration.

### Supabase: Google provider and application return URLs

1. Open Supabase Dashboard.
2. Select organization `shawwnn's Org` and project `song-key-finder`.
3. For the Google provider, navigate to **Authentication → Sign In / Providers → Google**.
4. For application return URLs, navigate to **Authentication → URL Configuration**.

Configured Supabase Google-provider values:

| Setting | State | Why |
| --- | --- | --- |
| Enable Sign in with Google | On | Activates the approved provider |
| Client IDs | Google Web OAuth client ID | Public app identifier supplied by Google |
| Client Secret (for OAuth) | Populated and masked | Confidential value entered directly by the product owner |
| Skip nonce checks | Off | Keeps the safer nonce validation behavior |
| Allow users without an email | Off | The saved-song account requires a normal Google identity with email |
| Callback URL | `https://dgcjxjxblvchynlkdhpw.supabase.co/auth/v1/callback` | The same URL registered in Google Cloud |

Configured Supabase URL values:

| Setting | Value | Why |
| --- | --- | --- |
| Site URL | `http://localhost:8080` | Default local destination after authentication |
| Redirect URL allowlist | `http://localhost:8080/**` | Allows approved routes under the local app, including future saved-song review routes |

The localhost address intentionally uses HTTP because it runs only on the developer's machine. A production deployment must use an approved HTTPS origin and must be added separately to both Google Cloud and Supabase.

### Local application: browser-safe configuration

The ignored `.env.local` file contains only:

- `VITE_SUPABASE_URL`: the public project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the browser-safe publishable key.

The application does not need the Supabase secret API key, database password, or Google client secret. `client/auth/AuthProvider.tsx` builds `redirectTo` from the current browser origin and an approved application path. Supabase accepts it only when it matches the redirect allowlist.

## How the services hand the user to one another

```mermaid
sequenceDiagram
  participant U as User browser
  participant A as SongKeyFinder localhost:8080
  participant S as Supabase Auth
  participant G as Google OAuth

  U->>A: Choose Sign in with Google
  A->>S: signInWithOAuth with local return path
  S->>G: Redirect to Google consent/login
  G->>S: Return to project-specific /auth/v1/callback
  S->>S: Exchange code and create Supabase session
  S->>A: Redirect to allowed localhost route
  A->>S: Restore session with publishable key
  S-->>A: Authenticated user identity
```

There are two different destinations:

1. **Google → Supabase callback**: Google sends the OAuth result to the hosted Supabase Auth service.
2. **Supabase → SongKeyFinder return URL**: Supabase sends the signed-in browser back to the local application route.

The browser never needs the Google client secret. Supabase uses that secret on its hosted Auth service.

## Next verification gate

Before calling G3 complete:

1. Add the approved Gmail address as a Google OAuth test user.
2. Implement or expose the planned sign-in/sign-out control without adding saved-song CRUD yet.
3. Start the app with `pnpm dev` and verify anonymous Analyze still works.
4. Complete Google sign-in and confirm return to an allowlisted local route.
5. Refresh and confirm the Supabase session is restored.
6. Sign out and confirm user-scoped query state is cleared.
7. Use two distinct authenticated users plus an anonymous client to verify the RLS matrix before treating the database boundary as passed.

Do not configure production URLs, publish the OAuth app, commit, push, or deploy without the applicable product-owner gate.
