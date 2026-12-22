# Song uniqueness — phase 1 design proposal

Status: design for owner review. No schema or application changes are approved by this document alone. See the [discovery record](./SONG-IDENTITY-AND-SETLIST-GRILLING.md) for the decisions and later pipeline items.

## Owner direction

- One song may have multiple selectable versions and a combined song history.
- Different compositions can share a title and retain separate histories.
- Title is required. Key, YouTube link, artist and song leader are optional.
- A dedicated song-leader field is planned for the last phase. Existing section leaders and the account that posted a setlist entry have different meanings.
- Exact title, key and YouTube video matches prompt reuse. A title-only search shows matching versions. Users may create a distinct song explicitly.
- A successful setlist save with an edited key or link makes that version reusable without altering earlier entries.

## Proposed model

| Record | Purpose |
| --- | --- |
| Song | Stable ID and display title for a composition. Two songs may have the same title. |
| Song version | Stable ID linked to a song, with optional key, YouTube video URL and artist. Preserve versions used by past setlists. |
| Setlist slot | References the selected song/version and records the service date through its setlist. The current section leader remains the planned main singer. |
| Team repertoire | One membership per team and song. Selecting or creating a song adds membership if absent. |
| Version attribution, last phase | Optional song leader associated with a version. Decide whether this means the person who posted it, sang it, or both before adding the field. |

The exact tables and foreign keys are proposed. The current schema has `songs` and `setlist_items`, with key and URL on the item. A migration must preserve existing IDs, setlist references and correction history. Do not infer a historical singer from `entered_by`.

## Matching rules

| Input | Proposed behavior |
| --- | --- |
| Title only | Show matching songs and versions, latest team record first. Show available details; allow explicit creation. |
| Same title, key and video | Prompt to reuse the matching entry. Never silently merge. |
| Same song, different key or video | Offer a separate selectable version under that song. Preserve combined song history. |
| Same title, different composition | Allow explicit creation of a separate song with its own history. |
| Missing key, video, artist or leader | Accept the entry. Missing values do not prove a match or justify automatic creation. |
| Different URLs for the same YouTube video | Validate and compare the video ID. Retain a safe HTTPS video URL for navigation. |
| Similar spelling | Suggest candidates and let the user choose or continue. Never merge on fuzzy similarity. |
| Save after editing a suggestion | Reuse an existing matching version or create one when the save succeeds. Do not overwrite prior versions. |

Artist and leader are optional recognition details. Whether a changed artist alone establishes a distinct version remains a design decision. The leader field is deferred, so phase 1 matching cannot depend on it.

## Proposed safeguards

- Use stable IDs for identity. Do not enforce global title uniqueness.
- Normalize title whitespace and case for search. Compare validated YouTube video IDs for equivalent URLs. Keep original display text where appropriate.
- Recheck matches on the server when saving. Use an atomic database operation for version selection or creation, slot save and repertoire membership. Check team permissions and protect retries and concurrent requests.
- Where title, key and video match across multiple distinct songs, ask the user to choose the intended song. A title match cannot establish composition identity.
- Define a per-song uniqueness rule for complete key/video combinations after examining existing data. Nullable fields need an explicit policy. Do not treat two absent values as evidence that entries are identical.
- Prevent the same song from appearing twice in one service. The owner approved this rule. Whether two versions count as the same song for that check remains to be confirmed.
- Show saving and failure states. Preserve history if an admin later merges duplicates.

## Alternatives and trade-offs

The recommended song-and-version model keeps combined history and lets users select a version. It requires a migration and additional relationships, with moderate maintenance and testing costs. It fits the existing Supabase/PostgreSQL architecture without a new service. Reverting after versions are used requires a careful data migration.

Keeping every version as a separate song row is simpler initially, but combined history needs a grouping relationship later and accidental duplicates become harder to distinguish. Enforcing a unique title is simpler still, but blocks different compositions with the same title and conflicts with the owner's decision.

## Validation before implementation

Inspect authorized test data and references. Test same-title compositions, optional fields, exact and partial matches, equivalent YouTube URLs, concurrent saves, retries, permissions, failed writes, repeated service slots, history and repertoire membership. Verify migrations and rollback in a test environment before any production change.

## Later phases

Song-selection previews and UI follow the identity rules. The admin duplicate bulletin is a separate later feature. Dedicated song-leader attribution is last. No external notification service is required.

## Phase 1 delivery checklist

1. Review the proposed song/version relationship and resolve the outstanding identity rules below.
2. Inspect existing catalog rows, setlist references and repertoire memberships in an authorized test environment. Record counts and ambiguous matches without changing hosted data.
3. Draft an additive migration and a protected save operation. Preserve historical slot values and IDs. Define retry and concurrency behavior before applying a migration.
4. Verify the migration and save operation in a disposable database. Review authorization and error paths.
5. Review the diff and test results with the owner before applying any hosted migration or starting the next phase.

### Acceptance checks

| Scenario | Expected result |
| --- | --- |
| New title, no optional fields | Save succeeds and adds the song to the team's repertoire. |
| Existing title only | Return matching songs and versions for selection without silently creating a row. |
| Same title, key and YouTube video | Prompt reuse of the existing entry; a retry does not create a duplicate. |
| Equivalent YouTube URLs | Recognize the same video ID after validation. |
| Different key or video for the selected song | Save a reusable version and retain earlier history. |
| Different compositions with the same title | Permit distinct song IDs and separate histories. |
| Similar spelling | Suggest a candidate and allow the user to ignore it. |
| Failed or concurrent save | Avoid partial writes and accidental duplicates; show a clear failure or reuse result. |
| Unauthorized team access | Deny the write and expose no protected data. |
| Same song in two service slots | Reject the duplicate across sections. Proposed comparison is the shared song ID, including its versions. |
| Selecting an existing song | Add one team repertoire membership if absent. |
| Version selected and edited | Leave historical entries unchanged and make the saved version available later. |
| Admin merge | Preserve references and audit history. Full admin bulletin and merge UI belong to the later feature. |

These are acceptance targets for the design. They have not been executed.

## Decisions to settle before migration

- Confirm the proposed shared song ID rule for preventing two versions of the same song in one service.
- Decide how to handle an artist-only difference and incomplete version details without incorrectly combining distinct songs. The optional leader field stays deferred.
- Review the migration strategy for existing title collisions and ambiguous historical entries. Do not automatically group them by title.

## Approval boundary

The next step is owner review of the identity model and the decisions above. Once approved, implement and verify Phase 1 locally. Hosted migrations, production changes and deployment require separate authorization.

## Delivery breakout

See the [phased delivery plan](./SONG-UNIQUENESS-PHASE-PLAN.md) for review gates, acceptance checks and the 50/120 limits.
