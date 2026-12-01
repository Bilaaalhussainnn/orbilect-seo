# Footer availability fix v24

The checked GitHub main was 61bdc10. The existing DesignRush API handler generated an iframe document; it did not fetch DesignRush on the Node server. Hostinger's screenshot reports very slow successful requests, but does not include the full request paths, worker resource charts or traces needed to prove the cause of every outage.

## Changes

- Replace the global footer's live DesignRush iframe with a small local-logo profile link. No DesignRush JavaScript, third-party iframe, API request or vendor wait is needed to render the footer. SelectedFirms and the other footer content remain.
- Retire DesignRush's old widget endpoint to a script-free local badge document, covering cached older pages. Cache that response for five minutes in browsers and a day on shared caches. A restrictive CSP prevents scripts and nested frames in that document.
- Disable automatic Next.js prefetch on footer links. Opening the footer should not initiate background route prefetch for dozens of links on every visit; ordinary navigation still works.
- Add `X-Orbilect-Availability-Fix: footer-v24` and the same marker in `/api/health`, preserving the previous release marker used by older checks.
- Other providers on Reviews remain opt-in. Existing image optimization, canonical metadata and agent features are preserved.

## Verification

Run `npm ci`, `npm run build`, `node scripts/check-footer-availability-v24.cjs`, `node scripts/check-search-v16.cjs`, `node scripts/check-agent-readiness-v23.cjs` and `node scripts/check-reliability-v21.cjs`.

The availability check rejects server-side external fetches, verifies all public footers have no iframe, checks the compatibility endpoint, tests unknown-provider rejection and performs 64 requests with 16 concurrent requests per batch. Local timings do not predict production timing.

## Redeployment and Hostinger checks

Publish from the supplied isolated-worktree publisher. It fetches current main, checks applicability, builds/tests before committing, then uses a normal non-forced push. Local edits are preserved. If main has incompatible newer changes, it stops and retains the worktree for inspection.

After Hostinger completes deployment, purge the CDN/page cache once, including the homepage and `/api/review-widgets/designrush?theme=footer`. Do not disable all caching. Use Hostinger's production Next.js start command (`npm run start`), not `next dev`, and set NODE_ENV=production. Do not run repeated image builds or npm installs on incoming requests.

Verify `/api/health` contains `availabilityFix: footer-v24` and the homepage response header has the marker. If the same delay continues, obtain UTC timestamps, full slow URL paths, response/worker timings, CPU, memory, restart/OOM history and firewall block logs from Hostinger. A slow `/api/health` alongside static assets suggests a broader hosting/proxy/worker bottleneck; an unavailable asset may involve CDN/network/firewall. An HTTP 200 alone does not establish timely availability. IP blocking requires Hostinger investigation and cannot be repaired by a footer patch.

No code patch can guarantee continuous uptime or a Google ranking. This patch removes the live global widget dependency and reduces avoidable route traffic; production monitoring must confirm the remaining cause.
