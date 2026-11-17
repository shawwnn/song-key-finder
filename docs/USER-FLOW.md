# User Flow

## Happy path
Landing → Analyze → Enter YouTube link → Validate → Processing → Result → Analyze another

## Landing
- Explain the single core job.
- Primary CTA opens Analyze.
- Do not advertise out-of-scope features as available.

## Analyze
- Accept only YouTube video links currently supported by the backend.
- Prototype: a YouTube URL is format-checked and shows labeled mock results; no audio is fetched.
- Show a safe source label after validation; do not expose provider job IDs.
- Allow editing the link before submission.
- Validate on client for usability and again on server for security.
- Disable submission while invalid or already submitting.

## Processing
- Show a truthful processing state.
- Do not invent percentage progress if the backend does not report it.
- Prevent accidental duplicate submissions where practical.
- Provide a recovery path for failures/timeouts.

## Result
- Show key and mode prominently.
- Explain confidence/uncertainty in understandable language.
- Show alternatives only when useful.
- Identify the analyzed source by a safe YouTube label, not by exposing internal provider identifiers.
- Provide Analyze another action.

## Error states
- Unsupported or malformed link.
- Provider URL-access failure or unsupported source.
- Analysis failure.
- Low-confidence/ambiguous result.
- Network/API unavailable.
- Unexpected server error.

Errors should explain what happened and what the user can do next. Do not expose stack traces or internal implementation details.
