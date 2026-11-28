# Builder Key Audit and Repository Hardening

## Problem

Builder.io reported an active security incident involving unauthorized use of some private keys and employee accounts. The SongKeyFinder repository contained a tracked `.env` file with a `VITE_PUBLIC_BUILDER_KEY` placeholder, so we needed to determine whether this was a real exposed credential, whether the application or npm used it, and whether repository cleanup was required.

## Solution

We audited the working tree and reachable Git history without printing credential values.

- Confirmed the Builder value was only `__BUILDER_PUBLIC_KEY__`, not a live key.
- Confirmed no Builder SDK, Builder npm package, or application source used the variable.
- Confirmed no high-confidence credential patterns were present in the repository or production bundle.
- Removed the tracked `.env` file.
- Updated `.gitignore` to ignore `.env` and other environment files while retaining `.env.example`.
- Moved the non-secret `PING_MESSAGE` setting into `.env.example`.
- Added the dependency-free `pnpm security:scan` check for common private-key, token, and secret-bearing environment patterns.
- Kept `builder.config.json` because it contains hosting configuration, not a credential.

## Outcome

The audit found no real exposed API key and no Builder-related security issue in this repository. The cleanup was committed as `d93205b` (`chore: remove tracked env configuration`) and merged into `main` in PR #4.

Verification completed successfully:

- TypeScript validation passed.
- 18 test files and 72 tests passed.
- Client and server production builds passed.
- Repository and production-bundle credential scans passed.
- Temporary incident-plan documents were removed after completion.

No production deployment was performed.

## Tradeoffs and limitations

- We did not rotate Builder credentials because no real Builder credential was present in the repository. Account-level Builder and GitHub audit logs were not independently accessible from the local checkout.
- Removing `.env` improves repository safety but means local developers must create their own environment file from `.env.example` or use the approved environment-management workflow.
- The new scanner uses high-confidence heuristics and has no additional dependency. It improves basic prevention but is not a replacement for provider secret scanning or a dedicated security platform.
- The cleanup was merged to GitHub but not deployed to production; deployment remains a separate operational decision.

## References

- [Builder API key documentation](https://site.builder.io/c/docs/using-your-api-key)
