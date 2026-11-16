# Product Scope — SongKeyFinder MVP

## Product promise
A user supplies a supported audio file and receives an estimated musical key, major/minor mode, an uncertainty/confidence indication, and alternative candidates where useful.

## Primary user journey
1. Open the landing page.
2. Choose Analyze.
3. Upload a supported audio file.
4. Review file validation.
5. Start analysis.
6. See processing status.
7. Receive the estimated key, mode, uncertainty, and alternatives.
8. Analyze another file or recover from an error.

## Included in MVP
- Dark Studio responsive web experience.
- Landing, analyze, processing, result, error, and not-found states.
- Initial WAV and MP3 support, subject to decoder and hosting verification.
- Key-detection engine (implementation approach decided in the audio-engine phase).
- Major/minor mode estimate.
- Honest uncertainty communication.
- Alternative candidates when useful.
- Secure upload validation and temporary-file cleanup.
- Tests, deployment, and operational basics.

## Explicitly excluded
- Login, registration, user profiles.
- Supabase Auth/database.
- Saved song library or song management.
- Search/filtering of saved songs.
- Chord detection, BPM, transposition.
- Native iOS/Android apps.

## Conditional feature: YouTube
A YouTube URL field may only be enabled after a compliant, authorized method for accessing the audio has been established and reviewed. Until then it must be absent, disabled, or clearly marked unavailable. Do not build an unauthorized downloader or extractor.

The current frontend prototype checks the format of a YouTube URL and shows labeled mock results only. It does not fetch, download, or process audio from the link.

## Product principles
- Accuracy and honesty over impressive-looking claims.
- Clear, simple upload-to-result journey.
- Do not claim certainty where the signal is ambiguous.
- Do not advertise accuracy until measured on an appropriate held-out dataset.
- Do not retain uploaded audio beyond the processing need unless an explicit retention policy is approved.

## Open product decisions
- Maximum file size and duration: set after hosting/resource benchmarking.
- Minimum useful audio duration: establish through engine evaluation.
- Public accuracy target: set after baseline evaluation.
- Whether to show a numeric confidence score or qualitative uncertainty: decide after calibration evidence.
