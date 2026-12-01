# Availability v25: remove embedded external services

Based on GitHub main 8dfbe74. The user's deployment transcript shows v24 built, passed all checks and pushed successfully. `verify-live.cjs` then failed to fetch the live site. The supplied Hostinger screenshot states the failed request had no origin access-log entry and did not reach Node. That is not evidence of a compilation failure or of a hanging Next.js fetch.

## Changes

- Delete every review-widget script and document. The old endpoints for DesignRush, Trustpilot, Clutch, TrueFirms and SmartCustomer return empty HTTP 410 responses; unknown providers return 404. No vendor script remains there.
- Remove the Reviews iframe component and embed configuration support. Existing platform cards and profile links remain, with locally hosted logos.
- Replace the Careers Mustakbil iframe and cross-window resize listener with an ordinary job-board link; keep the careers design.
- Remove DMCA's automatic helper script and remote badge image. If a genuine certificate ID is configured, show only a link to its status page.
- Enforce `frame-src 'none'; object-src 'none'; base-uri 'self'` site-wide. Structured-data scripts and the first-party Next.js scripts still work. No embedded third-party page can load.
- Keep v24's local footer badge and no-prefetch footer links. Bound the optional browser currency fetch to eight seconds; on failure show USD. Existing server-side external calls already use timeouts and are not required to render the static homepage.
- New availability marker: `widgets-removed-v25` in `/api/health` and `X-Orbilect-Availability-Fix`.

## Scope

Preserve Naila, enquiry capture, the site design, public content, metadata, canonicals, schema, optimized images and agent discovery. Product support and lead delivery still contact their configured backend when used. Removing those working services would not repair a request blocked before reaching the app.

## Checks

Production build/TypeScript; 97-page metadata checks; public HTML has no iframes or external script sources; test with external Node fetches rejected and a configured DMCA certificate; all retired providers return empty 410; 64 successful production requests at concurrency 16; existing Naila/lead, agent and Shopify tests. Local measurements are not production uptime measurements.

## After deployment

Purge old CDN/page cache once. Run the supplied live verifier; it prints HTTP results and underlying network error codes instead of the unhelpful `fetch failed` alone. A retired widget endpoint returning 410 is expected.

If requests still produce no origin log, ask Hostinger to trace the request from edge to origin using exact UTC timestamps, client public IP and hostname. Compare `/api/health`, `/` and a static image from mobile data and Wi-Fi. Ask for edge/WAF logs and connection/reset/TLS routing evidence. Application code cannot repair a failed route that never reaches its server.
