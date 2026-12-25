# Song uniqueness — Group G local verification

## Result

All 113 migrations and 39 SQL checks passed on isolated PostgreSQL 17.12. Concurrent save and merge checks passed.
A 390-pixel Chrome preview passed search, reuse, leader, thumbnail and admin review checks.
No hosted data was changed. Physical phone handoff and hosted Supabase behavior remain unverified.

## Repeat the database checks

Use Docker and OpenSSL. The runner uses a cached PostgreSQL image and never pulls it automatically.
```bash
docker pull postgres@sha256:1b1eb5b6a5814539681da4115da7c68dba070af277f94e0a771b05d3b2ff4b3a
bash scripts/test-song-postgres.sh
```
The runner creates a network-isolated container with temporary storage and removes it on exit.
Auth roles and users are synthetic. The checks use PostgreSQL permissions with a local `auth.uid()` substitute.

## Review the mobile preview

Run `pnpm exec vite --config scripts/vite.song-preview.config.ts` and open `http://127.0.0.1:4174`.
For a phone on a trusted local network, add `--host 0.0.0.0` and use the computer's IP on port 4174.
This exposes the test server on the local network. Stop it with Ctrl+C after review.
The preview uses synthetic data without Supabase. YouTube thumbnails and fonts can contact external sites.
Check the dropdown, reuse prompt, merge confirmation and thumbnail size. Tap the video link on the phone.

## How the commits connect

- `c831d68` G.1 creates the isolated migration and SQL runner.
- `43fc30f` G.2 verifies simultaneous saves share one slot.
- `3071d9c` G.3 verifies a merge blocks a save of the archived song.
- `77bbd99` G.4 adds the local mobile preview entry.
- `1f5f0ab` G.5 supplies synthetic songs and leaders.
- `c9b8a7c` G.6 exercises the search and reuse controls.
- `d8d6351` G.7 adds admin review and disconnects preview data access.
- `b520a6d` G.8 guards the preview entry outside its test configuration.

The database checks protect the stored records while the preview makes the same decisions visible on a phone.

## Remaining verification

Review actual collisions in a separately authorized disposable Supabase project before any production migration.
Check real phone app handoff and authentication there. Production rollout requires separate owner approval.
