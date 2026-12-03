# Runtime reliability v33 — 3 December 2026

## Findings and limits

Hostinger's supplied logs report 799–877-second requests. This checkout cannot access those logs or the Hostinger process. Current main already retires vendor widgets and prerenders public pages; no external API is needed to serve homepage/contact HTML. The old DesignRush explanation is therefore insufficient.

Direct live checks from this environment returned homepage 200 in 9.33 seconds, health 200 in 7.76 seconds and sitemap 200 with 7.76-second time to first byte. Health performs no external calls. These observations cannot isolate origin processing from network/CDN queueing. No reproduction of the reported 15-minute stall was obtained locally.

The code did contain indefinitely waiting upload parsers and ignored upstream response bodies. An AbortSignal is not by itself a complete caller deadline if a fetch adapter does not honor it. Those are repaired here without claiming they explain every production incident.

## Changes

- Public JSON uploads: 5-second wall-clock body budget and byte limits; explicit 408/413 responses.
- External server fetches: deadline races include headers and full body; 2 MiB response cap; cancellation and detached responses release connections even when callers ignore a response.
- At most eight in-flight external calls per origin per Node worker; optional archive/visit/count traffic is limited to two. Saturation fails promptly rather than queues indefinitely. These are per-process safeguards, not a distributed rate limiter.
- Lead storage failure remains an explicit failure; no false success, no deletion of pending notification state. Optional event archiving may be skipped during overload and is not an audit-grade queue.
- Existing public HTML rendering, schema, self-canonicals, brand-first titles, retired widgets, static image delivery and review design remain intact.
- New `X-Orbilect-Runtime-Fix: bounded-io-v33` response header and `runtimeFix` health field identify this deployment.

## Validation

Production build, IO fault injection, real TCP upstream body stall, slow uploads to Naila/inquiries/MCP, 48 concurrent public requests during eight stalled upstreams, 55-turn lead/consent/retry flow, MCP SDK checks, and 97-page metadata/schema/heading/canonical checks passed locally. Measured maximum public response during the stall test was 459 ms; this is not a hosting capacity or uptime guarantee.

## After deployment

1. Verify `/api/health` contains `runtimeFix: bounded-io-v33` and the homepage response has the new header. A successful GitHub push alone is not proof that Hostinger deployed it.
2. Measure homepage, contact and health from two independent networks. If even health stalls, request Hostinger edge arrival, upstream connect, upstream header and completion timings with request IDs, plus Node event-loop lag, memory/restart and socket counts. Correlate with application logs before attributing the remaining problem to a widget.
3. In Search Console run homepage URL Inspection → Test live URL → Request indexing once after reliable live fetches. Review Crawl Stats → Host status, Page indexing, Manual actions and Security issues. Those private reports are required to diagnose Google's current indexing state.
4. Existing sitemap URL is unchanged. Do not repeatedly resubmit or change titles to compensate for availability problems. Ranking and rich results are selected by Google and cannot be guaranteed by this patch.
