# SongKeyFinder MVP Release Checklist

This checklist defines the release gate for the real MVP. The current repository
has a working live Magic Chords integration, but it does not satisfy the full public-release checklist yet.

## Product scope

- [x] One supported YouTube video-link journey is documented and works end to end.
- [ ] Accounts, saved library, file uploads, chords, BPM, transposition, and native mobile apps remain excluded.
- [x] Mock data is removed from the default production path and never presented as real analysis.
- [x] Key, mode, confidence, and alternatives are displayed only when returned by the selected provider.
- [x] Known uncertainty and provider limitations are visible to users.

## Governance and provider approval

- [x] Magic Chords terms are confirmed for the intended use and public-source posture by the product owner.
- [x] YouTube URL processing uses the approved Magic Chords access method.
- [ ] Provider limits, retention behavior, required attribution, and undocumented fields are recorded.
- [ ] Product owner approves the live adapter and any required provider credentials.
- [ ] Product owner approves the shared provider quota and release scope.

## Security and API

- [x] Provider calls occur only through Express; the browser never calls Magic Chords.
- [x] Provider job IDs and credentials never reach the browser, logs, or source control.
- [ ] Tokens expire after two hours and expired/tampered tokens are rejected.
- [x] Input validation, provider result validation, stable errors, and timeout behavior are implemented and tested; cleanup is not applicable because no files are stored.
- [ ] Rate-limit safeguards and `Retry-After` handling are implemented and documented as per-instance best effort.
- [ ] Production CORS is restricted to approved origins.
- [ ] `.env` and all secrets are excluded from version control.

## Verification and operations

- [x] Unit, API, and frontend tests pass; a real-link smoke test was completed manually.
- [x] Typecheck, tests, and production build pass in the current checkout.
- [ ] Responsive, keyboard, focus, and contrast review is complete.
- [ ] Production host compatibility, timeouts, environment variables, and costs are verified.
- [ ] Health checks, logging, rollback, and incident guidance are documented.
- [ ] Product owner approves deployment and public release.

## PWA readiness (only a release gate if approved in MVP scope)

- [x] Manifest and theme metadata are present and served with the correct content type.
- [x] 192px, 512px, and maskable install icons are generated from the existing navbar `BrandMark` reference.
- [ ] Production SPA/deep-link fallback is verified on the selected host.
- [x] A service worker and honest offline shell are implemented without caching analysis, authentication, tokens, or private API responses by default.
- [ ] Browser-level installability, offline, keyboard, mobile, and contrast checks are documented.

See `docs/PWA-READINESS-AUDIT.md` for the findings and staged low-change plan.
