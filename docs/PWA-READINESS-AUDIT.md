# SongKeyFinder PWA Readiness Audit

Date: 2026-12-01

## Executive conclusion

SongKeyFinder now has the first low-change PWA milestone implemented: install metadata, dedicated icons, a production SPA fallback, a static-shell service worker, and a truthful offline notice. It is not yet fully PWA-verified because browser-level installation, offline navigation, and accessibility checks remain outstanding.

The lowest-risk path is to keep the current React/Vite/Express architecture and add a small PWA track after the existing release blockers are addressed. The first PWA milestone should cover install metadata, icons, deployment routing, and a truthful offline shell. It should not cache analysis responses, authentication data, or provider results by default.

The implementation deliberately keeps analysis, authentication, Supabase, and private API responses network-only. No new backend or application framework was introduced.

## Audit scope and evidence

The review covered the repository structure, app entry point, HTML shell, routing, shared layout, public assets, Vite and Netlify configuration, server production entry point, current tests, and release documentation.

Checks run on 2026-12-01:

- `pnpm test` — passed: 77 tests across 19 test files.
- `pnpm typecheck` — passed.
- `pnpm security:scan` — passed: 183 repository files checked.
- `pnpm build` — passed for the client and server builds.
- Local production HTTP smoke check — `/`, `/analyze`, `/saved-songs`, and `/api/ping` responded; the manifest, service worker, offline page, and PNG icons returned the expected content types.

The production client build also reports a performance warning: the main JavaScript bundle is approximately 684 kB minified before gzip (approximately 199 kB gzip).

## Findings

| Area | Status | Evidence | Recommendation |
| --- | --- | --- | --- |
| Responsive/app-like UI | Partial pass | `index.html` has a viewport declaration; Tailwind responsive classes, a mobile navigation menu, a skip link, focus styles, and `min-h-dvh` are present. | Keep the current layout. Complete manual mobile, keyboard, focus, contrast, and screen-reader verification before release. |
| Web app manifest | Implemented | `public/manifest.webmanifest` is linked from `index.html` and served as `application/manifest+json`. | Validate install promotion in supported browsers and keep manifest values aligned with the final product name. |
| Install icons and branding | Implemented | 192px, 512px, maskable 512px, and Apple touch PNGs are generated from the existing Dark Studio mark. | Keep `BrandMark` and `public/songkeyfinder-favicon.svg` as the logo references; visually verify installed icons on target platforms. |
| Service worker | Implemented baseline | `public/sw.js` is registered in production and uses a versioned static-shell cache. `/api/*` and cross-origin requests are excluded. | Browser-test update, activation, and cache invalidation behavior. |
| Offline behavior | Implemented baseline | `public/offline.html`, navigation fallback, and a global online/offline notice explain that analysis and saved-song syncing require a connection. | Verify offline navigation and reconnection behavior in a real browser. |
| SPA/deep-link deployment | Partial pass | `server/node-build.ts` serves `index.html` for non-API routes, and `netlify.toml` now has an explicit `/*` fallback after `/api/*`. | Verify direct routes on the selected production host; the local production server has been checked. |
| Network/data caching | Partial pass | `fetch`-based analysis and Supabase-backed saved songs are online-dependent. Session storage is used only for a pending saved-song flow. | Keep provider/API responses network-only by default. If offline saved-song viewing is later desired, document privacy, invalidation, and sign-out deletion behavior before caching. |
| Performance | Needs work | The client build emits a 684 kB minified main JS chunk warning. Global CSS imports Google Fonts from a remote origin. | Treat route-level code splitting and font loading as a later performance pass. Prefer a local/system font fallback or an explicit font cache policy before claiming offline completeness. |
| Accessibility | Good baseline, verification incomplete | Labels, `aria` states, focus-visible rings, a skip link, semantic navigation, and reduced-motion utility classes are present. | Run Lighthouse or axe plus keyboard and screen-reader checks. Verify the mobile menu focus behavior and focus return after closing. |
| Security/deployment | Release work remains | Express currently uses wildcard CORS; deployment/runtime behavior is not fully verified. | Keep existing release gates: restrict CORS, verify host timeouts/environment variables, and do not add broad service-worker caching that could retain private data. |
| PWA-specific tests | Partial | Production HTTP checks cover manifest, service-worker, offline-page, icon, and deep-link responses. | Add one browser-level installability/offline smoke test and automated manifest assertions when browser tooling is available. |

## Logo reference decision

The current navbar logo should remain the reference source for future PWA icon work:

- Primary source: `client/components/layout/AppShell.tsx`, exported `BrandMark` SVG.
- Existing favicon reference: `public/songkeyfinder-favicon.svg`.
- Existing browser icon: `public/favicon.ico`.

No replacement logo is recommended. The future icon set should preserve the mark, use the Dark Studio background, and include enough transparent/background-safe padding for maskable icon cropping. The accessible text brand in the navbar should remain; the icon must not become the only brand label.

## Recommended low-change plan

### PWA-1 — Install metadata and icon set — implemented

Add the manifest link and theme metadata to `index.html`. Produce the required icon files from the existing `BrandMark`/favicon reference. Keep the app name and visual identity unchanged.

### PWA-2 — Deployment and route verification — configuration implemented

Add the selected host's explicit SPA fallback, then verify `/`, `/analyze`, `/saved-songs`, and an installed app launch URL in a production-like build. Keep `/api/*` routing separate from the SPA fallback.

### PWA-3 — Minimal offline shell — implemented baseline

Add a service worker with versioned static-asset caching and a small offline fallback. Do not cache provider requests, Supabase data, access tokens, or user-specific responses until a separate privacy and invalidation decision is approved.

### PWA-4 — Validation and performance — remaining

Add manifest/icon/service-worker checks, run Lighthouse or an equivalent browser audit, and complete keyboard, mobile, contrast, and offline verification. Address the main bundle warning only if measurements show it affects the target experience.

## Explicitly deferred

These are not required to make the current product PWA-ready and should not be added as part of this low-change plan:

- Push notifications.
- Background sync for analysis jobs.
- Offline YouTube analysis or remote audio caching.
- A native mobile application.
- A second backend or worker service.
- A new logo system.

## Release interpretation

The current product can continue to operate as a normal web application. It now has the implementation baseline for installation and a static offline shell, but it should not be described as fully verified until the selected host and target browsers pass installation, offline, accessibility, and update-behavior checks.

The current MVP release gates remain authoritative. PWA-1 through PWA-4 become release gates only after the product owner explicitly includes installability/offline behavior in the MVP acceptance scope.

## Reference material

- [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- [MDN: What is a progressive web app?](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/What_is_a_progressive_web_app)
- [MDN: Progressive web app best practices](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Best_practices)
