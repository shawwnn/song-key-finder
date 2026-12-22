# Song uniqueness — Phase 0 review

Status: repository review complete. Test-data review and owner approval remain pending. No application, migration or hosted database changes were made.

## 0.1 — identity design review

The owner chose a shared song history with separately selectable versions. Title is required. Key, YouTube link, artist and song leader are optional. Dedicated song-leader attribution is last in the pipeline.

The proposed structure is a stable song ID with versions beneath it. Different compositions may share a title. A title alone cannot establish identity. The existing section leader and the posting account are separate from the future version attribution.

The following choices need review before a migration.

| Decision | Recommendation | Why |
| --- | --- | --- |
| Same song in one service | Compare shared song IDs across all four slots, including different versions. | The owner wants no duplicate songs in one service and combined version history. |
| Artist-only difference | Show existing candidates and allow an explicit separate version when the artist differs. | A different artist can identify a recording, while an absent artist proves nothing. |
| Missing key or video | Show candidates and require a selection or explicit creation. Do not equate two missing values automatically. | Optional information cannot establish a match. |
| Exact title, key and video | Prompt reuse. If multiple songs match, show the candidates. | A matching combination can still need user confirmation. |
| Historical grouping | Preserve existing song IDs unless an explicit reviewed mapping links them. | Titles alone are unsafe for grouping. |

These recommendations refine the approved experience. They are not recorded as new owner decisions.

## 0.2 — migration and access review

### Observed dependencies

- `songs` has a UUID and title. No unique title constraint exists.
- `setlist_items.song_id` references `songs`. Key and URL currently live on each slot.
- `team_repertoire` has a composite team/song primary key and references `songs`.
- `setlist_changes` references slots and also stores previous and next values as text. Some identity corrections store song IDs in those values.
- The current client inserts songs and slots in separate requests. Existing authenticated song insert privileges and broad read policies require review before a protected save path is enabled.
- The admin identity-correction RPC can change a slot's song directly. Any new same-service guard must also cover corrections and concurrent writes.
- Personal saves are independent. Do not link or rewrite them during this migration.

### Proposed migration sequence

1. Inventory IDs, title collisions, slot references, repertoire memberships and correction references in an authorized test database.
2. Add version storage with access denied by default. Preserve current song IDs and existing slot values.
3. Create versions from existing slot details without automatically merging distinct song IDs. Keep incomplete or ambiguous cases traceable.
4. Verify counts and reference integrity. Review ambiguous mappings manually before adding constraints.
5. Add the approved protected save path with team authorization, transaction handling, retry protection and a same-service check. Restrict legacy direct writes when the replacement is ready.
6. Test corrections against the same rules. Keep past values and audit records intact.
7. Retain the original fields until verification and a rollback plan are approved. Do not drop or rewrite historical data as part of the initial migration.

### Read-only test-data checks

Run these only in an authorized test environment. They have not been run against hosted data.

```sql
-- Candidate title collisions for review, not automatic merging.
select lower(regexp_replace(btrim(title), '[[:space:]]+', ' ', 'g')) as normalized_title,
       count(*) as song_count
from public.songs
group by 1
having count(*) > 1;

-- Existing song references and slot details.
select song_id, service_key, youtube_url, count(*) as slot_count
from public.setlist_items
group by song_id, service_key, youtube_url;

-- Existing repeated song IDs within a service.
select setlist_id, song_id, count(*) as slot_count
from public.setlist_items
group by setlist_id, song_id
having count(*) > 1;
```

Also record repertoire and correction counts before and after a test migration. Test two concurrent saves, including different slots in the same service.

### Environment limitation

No authorized test database connection was identified in the worktree. PostgreSQL and Supabase CLI commands were unavailable. The sandbox initially denied Docker socket access. A read-only check outside the sandbox confirmed the Docker daemon was not running, so no disposable database was started. The data inventory and migration checks remain open. No credentials were read or hosted services queried.

## Gate outcome

Source inspection and the migration-risk review are complete. The test-data inventory remains pending. Review the recommendations above before implementing the migration. Phase 1 and hosted rollout require their respective approvals.

## New owner priority — granular schema

The owner requested a granular schema with a limit or preference of three fields and asked that this be prioritized before other work. Clarify whether this means at most three columns per table, three required input fields, or a preference for three fields where practical. Pause schema design and migration work until this is clarified.

### Recommendation on field counts

Use the number of fields that accurately describes each record. There is no general three- or five-column normalization rule. Separate records when they have distinct identities or one-to-many relationships, such as a song and its versions. Keep optional attributes together when they describe the same version.

For example, a proposed version record could hold ID, song ID, key, YouTube URL and artist. Five columns are reasonable. A later optional leader reference may add another column or a related table if multiple attributions are needed. Review constraints, privacy and access rules for each relationship. Avoid splitting one record solely to meet a column count.

The 50/120 rule applies to changed code lines and line width, respectively. It does not impose a database column limit. This recommendation awaits owner agreement.
