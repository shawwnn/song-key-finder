# KeyFinder

KeyFinder is an audio-analysis web app that estimates a song's musical key and mode.

## Current strategy
**Product-first development:** establish governance and the frontend experience first, then implement the audio engine and API, integrate, test, and deploy.

## MVP boundary
The first release focuses on user-provided WAV/MP3 audio, key and mode estimation, uncertainty communication, and a reliable upload-to-result flow. Authentication, saved libraries, chord/BPM tools, transposition, and native apps are out of scope.

YouTube analysis is conditional on a compliant and authorized audio-access method. No unauthorized downloading or extraction is permitted.

## Repository layout (target)
```text
keyfinder/
├── AGENTS.md
├── README.md
├── .env.example
├── docs/
├── .agents/
│   └── skills/
└── apps/
    ├── web/
    └── api/
```

## Source of truth
GitHub is the canonical source repository. Builder.io and Codex must work against the same repository and follow `AGENTS.md` plus the relevant documents in `docs/`.

## Before implementation
Read:
1. `AGENTS.md`
2. `docs/MASTER-ROADMAP.md`
3. `docs/PRODUCT-SCOPE.md`
4. `docs/AI-WORKFLOW.md`
5. The document relevant to your assigned task

## Status
This package establishes Phase 0 governance documents. It does not create or configure the GitHub repository, connect Builder.io, install dependencies, or implement application code.
