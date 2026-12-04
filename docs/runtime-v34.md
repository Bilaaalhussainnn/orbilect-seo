# Runtime v34 — local application and deployment package

This release builds on bounded-io-v33. The homepage and contact page remain statically generated, review-provider endpoints remain intentionally retired (410), and ordinary Naila answers stay local. No design, review, schema, canonical or indexing settings change.

## Verified gaps addressed

- v33 raced its own timeout, but a caller's earlier AbortSignal could be ignored by an adapter until the wrapper deadline. v34 also races caller cancellation, skips already-cancelled requests and removes abort listeners when complete.
- Currency conversion now shares one in-flight request per worker, caches validated rates for 24 hours and uses a previously validated response for up to seven days since it was fetched when the provider fails. Failed refreshes have a 30-second cooldown. Cold failures return an explicit 503 and the existing UI keeps USD. A stale response is labelled in the UI; invented rates are never substituted. The upstream call has a three-second full-body deadline and a 64 KiB cap. The cache is per worker and resets on restart.
- `/api/health` now executes at request time, has no external IO and returns a changing `checkedAt` and request ID, with no-store headers. `Server-Timing` measures the health handler only, excluding the edge, queueing, Next startup and network time. It cannot independently locate an outage.

The package includes both the v33 baseline patch and this incremental change, plus full source copies of the affected files. The installer chooses a patch that applies cleanly and stops on conflicting local changes; it does not overwrite the entire repository. It does not create a different checkout, commit, push or change Hostinger settings.

## Local verification

`npm run build`, bounded-IO fault tests, v34 cancellation/cache tests, the production 48-request isolation test with eight stalled upstreams, slow-upload deadlines, Naila API recovery, availability, MCP and 97-page SEO checks. See the package README for commands. Local checks are not a guarantee of Hostinger uptime or Google indexing.

## Remaining production uncertainty

The previously reported 799–877-second Hostinger requests were not reproduced in this environment. v33 was already live when inspected on 4 December 2026. v34 closes the gaps above, but there is no evidence that it explains every reported incident. If the new release still stalls, use the included live verifier output with Hostinger's exact request timestamps, upstream connect/header/completion timings, process memory/restarts and event-loop evidence. A successful push or green build alone does not establish production availability.
