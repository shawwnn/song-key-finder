# Analyze form restoration summary

## Local commits

| Commit | Contribution |
| --- | --- |
| `fea87de` | Restores the single-link input and card, with an optional batch input. |
| `bb44679` | Tests switching modes and preserving multiple links. |
| `ed397b4` | Restores the Analyze heading and page spacing. |

The form uses the existing queue submission path. Completed results retain the existing Save key
dialog and its Smart Fill action for title and artist metadata. Smart Fill remains inside the
save flow, as in the earlier Analyze experience.

## Verification

`pnpm typecheck`, `pnpm test` (87 files, 254 tests) and `pnpm build` passed locally. The build
warned about the client bundle size. Browser verification and deployment remain pending.

## Queue test proposal

Test ten entries in one guest session, five guest and five signed-in entries, and ten signed-in
entries against an isolated database with a simulated provider. Check shared capacity, per-owner
visibility, and that an eleventh entry is rejected while all ten slots are occupied. Include
distinct users to check isolation. The existing SQL test covers ten entries for one guest only.

The owner is considering how to run the mixed cases. Do not treat these proposed checks as
completed production evidence. Richer setlist form integration remains a later stage.
