# My Posts review status

## Scope

Signed-in users can open My Posts from navigation and see whether their posts await review or are
confirmed. The existing Songs filter and reviewer permissions remain unchanged.

## Subphase commits

| Commit | Change |
| --- | --- |
| `83f48c8` | Add My Posts to signed-in navigation and test both navigation views. |
| `ec51e77` | Show confirmation status and explain when posts appear in Songs. |
| `128b6f7` | Keep the desktop header readable and retain secondary links in the menu. |

## Verification

Typecheck, all 377 tests, the security scan, production build and diff checks passed. A local
fixture preview showed both statuses and the desktop header. The build reports the existing large
client chunk warning. Authenticated production behavior still needs a manual check.
