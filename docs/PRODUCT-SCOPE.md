# Product Scope — SongKeyFinder MVP

## Product promise
A user supplies a YouTube video link and receives an estimated musical key, major/minor mode, an uncertainty/confidence indication, and alternative candidates where useful.

## Primary user journey
1. Open the landing page.
2. Choose Analyze.
3. Enter a YouTube video link.
4. Review link validation.
5. Start analysis.
6. See processing status.
7. Receive the estimated key, mode, uncertainty, and alternatives.
8. Analyze another link or recover from an error.

## Included in MVP
- Dark Studio responsive web experience.
- Landing, analyze, processing, result, error, and not-found states.
- YouTube video-link processing, subject to compliant and authorized audio access.
- Key-detection engine (implementation approach decided in the audio-engine phase).
- Major/minor mode estimate.
- Honest uncertainty communication.
- Alternative candidates when useful.
- Secure server-side URL validation and safe provider-job handling.
- Tests, deployment, and operational basics.

## Explicitly excluded
- Login, registration, user profiles.
- Supabase Auth/database.
- Saved song library or song management.
- Search/filtering of saved songs.
- Chord detection, BPM, transposition.
- Native iOS/Android apps.

## YouTube processing boundary
YouTube is the approved MVP input. The application may process a link only through a compliant, authorized audio-access method. Do not build an unauthorized downloader or extractor, bypass access controls, or imply that URL validation means audio access is available.

The current frontend prototype checks the format of a YouTube URL and shows labeled mock results only. It does not fetch, download, or process audio from the link.

## Product principles
- Accuracy and honesty over impressive-looking claims.
- Clear, simple link-to-result journey.
- Do not claim certainty where the signal is ambiguous.
- Do not advertise accuracy until measured on an appropriate held-out dataset.
- Do not retain source audio beyond the processing need unless an explicit retention policy is approved.

## Open product decisions
- Provider URL-access and processing limits: verify during the integration phase.
- Minimum useful source duration: establish through provider/integration evaluation.
- Public accuracy target: set after baseline evaluation.
- Whether to show a numeric confidence score or qualitative uncertainty: decide after calibration evidence.
