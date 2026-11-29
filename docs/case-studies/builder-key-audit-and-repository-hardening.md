# SongKeyFinder: A Trustworthy Musical-Key Analysis Workflow

## Problem

Musicians often want a fast way to identify a song's musical key from a video link, but analysis is not instantaneous or perfectly certain. The product needed to handle long-running external processing, explain uncertainty without inventing accuracy claims, and keep provider-specific access behind a server boundary. It also needed to remain within a compliant YouTube-processing scope: validating a URL must not be treated as permission to download or extract audio.

The starting point was a frontend prototype with mock analysis states. The challenge was to turn that experience into a working full-stack journey without introducing a separate backend service or presenting mock results as real analysis.

## Solution

SongKeyFinder was built as a React 18, TypeScript, Vite, and React Router SPA with Tailwind CSS, Radix UI, and an integrated Express 5 server. Shared TypeScript types keep the browser and API contract aligned.

The implementation:

- Validates supported YouTube watch, shortened, embedded, mobile, and Shorts URLs in the client and again with Zod on the server.
- Sends accepted URLs from Express to the Magic Chords API through a provider adapter. The adapter owns asynchronous submission, status polling, result normalization, and provider-error mapping.
- Keeps Magic Chords job IDs out of browser responses by issuing short-lived opaque SongKeyFinder analysis tokens. Tokens expire after two hours and are rejected when unknown or expired.
- Uses adaptive polling and staged progress copy in the UI. Users can keep waiting or stop the current browser polling session; the interface does not claim that stopping cancelled the upstream provider job.
- Displays the returned key and mode, plus confidence or alternative candidates only when the provider supplies usable values. The result page explains that key detection is an estimate and can be affected by modulation, speech, noise, or complex arrangements.
- Adds an explicit save flow with Google sign-in and a private Supabase `saved_songs` table protected by Row Level Security. Signed-in users can save an analysis or create a record manually, then view, edit, and delete their own title, artist, key, mode, and optional YouTube URL.
- Retains a mock provider for tests and local scenarios, while keeping the live provider in the default analysis path. The repository also removed tracked environment configuration and added a dependency-free security scan for common secret patterns.

## Outcome

The repository now contains a working end-to-end YouTube-link analysis journey: validate a link, submit asynchronous analysis, show truthful progress, display a mapped key result, recover from stable errors, and optionally save the result to a private library. The README records a successful real-YouTube smoke test through Magic Chords.

Current repository verification includes passing TypeScript validation, 18 test files with 72 passing tests, client and server production builds, and `git diff --check`. The result is a coherent, testable portfolio product rather than a claim of guaranteed musical accuracy or public production readiness. The source is available at [github.com/shawwnn/song-key-finder](https://github.com/shawwnn/song-key-finder).

## Tradeoffs

- Magic Chords was selected instead of building an in-house key-detection engine first. This shortened the path to validating the product workflow and kept the provider replaceable behind an adapter, but SongKeyFinder has not independently benchmarked provider accuracy or calibrated confidence values.
- The MVP accepts YouTube links only. File uploads, chord detection, BPM, transposition, and native mobile apps remain outside the approved scope, reducing implementation and compliance surface while limiting input flexibility.
- Analysis tokens and safeguards use in-memory server state. That keeps the initial architecture small and avoids a queue or shared database for jobs, but enforcement is per process and does not provide distributed rate-limit guarantees. Stopping the client also does not delete a provider job.
- The project is not presented as publicly deployed. Production CORS restriction, stronger operational safeguards, hosting limits and costs, final provider-term verification, and release approval remain documented follow-up gates.
