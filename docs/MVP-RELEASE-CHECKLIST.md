# SongKeyFinder MVP Release Checklist

This checklist defines the release gate for the real MVP. The current repository
is a prototype with a mocked provider and does not satisfy this checklist yet.

## Product scope

- [ ] One supported YouTube video-link journey is documented and works end to end.
- [ ] Accounts, saved library, file uploads, chords, BPM, transposition, and native mobile apps remain excluded.
- [ ] Mock data is removed from the production path and never presented as real analysis.
- [ ] Key, mode, confidence, and alternatives are displayed only when returned and verified by the selected provider.
- [ ] Known uncertainty and provider limitations are visible to users.

## Governance and provider approval

- [ ] Magic Chords terms are confirmed for the intended use and public-source posture.
- [ ] YouTube URL processing uses a compliant, authorized access method.
- [ ] Provider limits, retention behavior, required attribution, and undocumented fields are recorded.
- [ ] Product owner approves the live adapter and any required provider credentials.
- [ ] Product owner approves the shared provider quota and release scope.

## Security and API

- [ ] Provider calls occur only through Express; the browser never calls Magic Chords.
- [ ] Provider job IDs and credentials never reach the browser, logs, or source control.
- [ ] Tokens expire after two hours and expired/tampered tokens are rejected.
- [ ] Input validation, provider result validation, stable errors, timeouts, and cleanup behavior are tested.
- [ ] Rate-limit safeguards and `Retry-After` handling are implemented and documented as per-instance best effort.
- [ ] Production CORS is restricted to approved origins.
- [ ] `.env` and all secrets are excluded from version control.

## Verification and operations

- [ ] Unit, API, frontend, and end-to-end tests pass.
- [ ] `pnpm typecheck` and `pnpm build` pass from a clean checkout.
- [ ] Responsive, keyboard, focus, and contrast review is complete.
- [ ] Production host compatibility, timeouts, environment variables, and costs are verified.
- [ ] Health checks, logging, rollback, and incident guidance are documented.
- [ ] Product owner approves deployment and public release.
