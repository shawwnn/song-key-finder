# Phase 4 — Provider Integration Plan

Status: PLANNING COMPLETE — mocked implementation may proceed; live provider
activation remains gated.

## Recommendation

Use a replaceable, server-side provider adapter behind the existing Express
server. Keep the browser unaware of Magic Chords, provider job IDs, provider
response shape, and provider limits. Proceed now with mocked provider
integration, API contracts, architecture, and automated tests. Do not activate
real Magic Chords requests until the terms question about public source-code
publication is sufficiently clear.

## Intended use and terms assessment

The intended SongKeyFinder use is personal, educational, and non-commercial:

- personal music analysis;
- public GitHub source publication as a developer portfolio;
- no app-store distribution;
- no SaaS, subscriptions, paid access, advertising, or monetization.

The current [Magic Chords Terms](https://magic-chords.dev/terms), reviewed
2026-11-19, expressly permit personal, educational, and non-commercial
creative work. That language appears compatible with actual private use of
SongKeyFinder. However, the terms do not expressly address publishing source
code that contains an integration capable of calling the API. Public GitHub
publication is therefore an unresolved interpretation issue, not something we
will assume is automatically covered by personal-use permission.

The project must remain safe for public publication: no API credentials,
provider tokens, provider job IDs, personal access tokens, or secret-bearing
configuration may be committed. A public repository may contain the adapter
interface, mocked adapter, schemas, tests, and documentation, but real
credentials must be supplied only through local environment configuration.

## Terms clarification gate

Before enabling real Magic Chords calls, request written clarification on:

1. Whether a publicly visible, non-commercial GitHub repository may include
   source code that integrates with the public API.
2. Whether actual API use remains permitted when the repository is public but
   usage is limited to the author's personal, educational, non-commercial
   activity.
3. Whether the provider requires attribution, a notice, registration, or any
   additional restriction for this use.

Until clarification is received, the live adapter remains disabled by a
configuration gate and all automated tests use a mocked provider.

## Current provider findings

Source: [Magic Chords Public API](https://magic-chords.dev/api), reviewed
2026-11-19.

- URL analysis is asynchronous:
  `POST /api/v1/analyze/url` → job handle, then poll
  `GET /api/v1/jobs/{job_id}`, then retrieve
  `GET /api/v1/jobs/{job_id}/result`.
- The documented request accepts a public media URL, including YouTube URLs.
- YouTube cookie authentication is not available through the public API.
- Anonymous limits are currently documented as 12 heavy submissions/hour,
  30 light reads/minute, and 2 concurrent jobs per client.
- `429` responses include `Retry-After`; dead jobs may return `404` or `410`.
- Documented provider errors are 400, 404, 409, 413, 415, 429, and 503.
- The provider says job IDs are capability tokens. They must never be sent to
  the browser or written to logs.

Source: [Magic Chords Terms](https://magic-chords.dev/terms), reviewed
2026-11-19.

- The current terms permit personal, educational, and non-commercial creative
  work.
- Service availability and result accuracy are not guaranteed.
- Temporary processing files are stated to be removed after processing or
  expiry.
- Commercial/public MVP use is not approved by these terms as currently
  published. Obtain written clarification or an applicable provider agreement
  before release.

## Proposed SongKeyFinder contract

Browser-facing endpoint:

```text
POST /api/analyze
{ "url": "https://www.youtube.com/watch?v=..." }
→ { "analysisToken": "opaque-token", "status": "processing" }
```

```text
GET /api/analyze/:analysisToken
→ { "status": "processing" }
→ { "status": "complete", "key": {...}, "uncertainty": {...} }
→ { "status": "failed", "code": "...", "message": "..." }
```

The opaque token should be signed, short-lived, contain no provider job ID in
the client-readable payload, and expire after the approved two-hour lifetime.
The server maps the token to the provider job identifier without persistent
storage for the initial implementation.

## Provider adapter boundary

Create a modular adapter with methods equivalent to:

- `submitUrl(url)` — submit only validated YouTube URLs.
- `getStatus(providerJobId)` — map provider status to internal status.
- `getResult(providerJobId)` — validate and normalize the returned key data.

Routes should handle HTTP concerns only. The adapter should own provider URLs,
timeouts, response parsing, error mapping, and provider-specific behavior.

## Error mapping

| Provider | Internal code | User outcome |
|---|---|---|
| 400 | `INVALID_SOURCE` | Ask for a supported single video URL |
| 404/410 | `ANALYSIS_EXPIRED` | Ask the user to submit again |
| 409 | `ANALYSIS_NOT_READY` | Continue polling; never expose provider details |
| 413/415 | `SOURCE_UNSUPPORTED` | Explain that the source cannot be processed |
| 429 | `RATE_LIMITED` | Stop repeated requests and honor `Retry-After` |
| 503 | `PROVIDER_UNAVAILABLE` | Offer retry with a truthful service message |
| network/timeout | `PROVIDER_UNAVAILABLE` | Offer retry without exposing internals |
| invalid result | `INVALID_PROVIDER_RESULT` | Treat as an integration failure |

## Required implementation sequence

1. Add a provider-neutral interface, shared request/response/error types, and
   server-side URL validation.
2. Add a mocked provider adapter and contract tests for submit, polling, result
   normalization, and every documented provider error.
3. Implement signed two-hour analysis tokens and rejection tests for expiry and
   tampering.
4. Implement submit, polling, and result routes with timeouts and bounded
   polling.
5. Add the live Magic Chords adapter behind an explicit disabled-by-default
   configuration gate; do not call it in tests or development by default.
6. Prepare and send the terms clarification request; record the response.
7. Only after sufficiently clear permission, run an explicitly approved,
   quota-limited live smoke test.
8. Integrate the frontend and remove the prototype scenario picker from the
   production path.

## Explicitly out of scope

- Direct browser calls to Magic Chords.
- YouTube downloading, cookie use, scraping, or access-control circumvention.
- File uploads, transcription, exports, chord display, or tempo display.
- Database, queue, Redis, or separate backend service.
- Accuracy claims beyond the provider's returned fields.

## Remaining risks

- Public source publication may be governed by terms not explicit in the
  current Terms of Service.
- Provider terms, API behavior, quotas, and result fields may change.
- The provider states that availability and result accuracy are not
  guaranteed.
- A server-side credential, if later required, must be kept outside Git and
  outside frontend bundles.
- A public repository can be cloned and run by others; documentation must not
  imply that every clone is authorized to use shared credentials or provider
  capacity.

## Clarification request draft

Subject: Personal non-commercial project with public GitHub source

Hello Magic Chords team,

I am building SongKeyFinder for personal music analysis and educational
portfolio purposes. I do not plan to monetize it, offer it as a SaaS, charge
users, distribute it through app stores, or operate it as a public service.
I would like to publish the source code in a public GitHub repository so the
project can be reviewed as part of my developer portfolio. Actual API usage
would remain limited to my own personal, educational, non-commercial use.

Does your current API Terms of Service permit: (1) public GitHub publication
of source code that contains a server-side integration with the API, and (2)
personal API use while that source code is publicly visible? Are attribution,
registration, notices, or other conditions required?

I will not publish credentials, tokens, provider job IDs, or other secrets.

Thank you.
