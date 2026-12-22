# Song uniqueness — Group H local API verification

## Result

All 113 migrations applied to PostgreSQL 17 after GoTrue initialized its Auth schema. Local GoTrue and PostgREST
checks passed for access control, song saves, reuse, leader history, guarded merges, corrections and audit records.
The actual frontend also passed a 390-pixel Chrome check for creation, manual leader assignment and admin merge.

The full Supabase CLI stack was stopped when its database image exhausted the available disk headroom.
The successful checks used the official GoTrue and PostgREST images with a local PostgreSQL bootstrap.
The frontend check used a mocked sign-in state and real local API requests. No login or password was created.
Hosted Supabase, actual account data, OAuth and physical phone handoff remain unverified.

## Repeat the API checks

Install Docker, OpenSSL, curl and Python 3. Cache the pinned images before running the test.
```bash
docker pull postgres@sha256:1b1eb5b6a5814539681da4115da7c68dba070af277f94e0a771b05d3b2ff4b3a
docker pull public.ecr.aws/supabase/gotrue@sha256:85c8323c05854ba911a8b2968c513e7e1b4cf7ebf75a30124ae923e7127cf01f
docker pull public.ecr.aws/supabase/postgrest@sha256:ffef8afee67c1496cf617f21720073295ea5cf8809e8b9b9c1adbb58853f68fe
bash scripts/test-song-api.sh
```
The runner uses loopback ports, temporary database memory and random service secrets. It removes its own containers
and network on exit. The HTTP checks reject non-loopback endpoints. No hosted project is linked.

## Physical phone check

The local sample preview can show the thumbnail and YouTube link on a phone on the same trusted Wi-Fi.
Use the preview instructions in the [Group G summary](SONG-UNIQUENESS-GROUP-G-SUMMARY.md).
Open Admin review, tap the video thumbnail and check which app opens. Record the phone and result.

## How the commits connect

- `eed8706` H.1 bootstraps Auth roles and synthetic song records.
- `6477a3e` H.2 signs short-lived fixture tokens.
- `07c4385` H.3 restricts HTTP checks to loopback.
- `2e98c06` H.4 exercises access, saves, merges and audit history.
- `e42b35b` H.5 starts the pinned local services.
- `3a15eb9` H.6 connects setup, tests and cleanup.
- `db648f6` H.7 updates the integration review.

The fixture tokens let the API enforce the same member and admin boundaries used by the song workflows.

## Remaining approval

Review actual collisions in an authorized disposable Supabase project. Production migration and release need
separate owner approval. No hosted changes or deployment were made.
