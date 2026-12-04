# Orbilect SEO crawl and visibility review — v38

Checked 5 December 2026 (Asia/Karachi), against GitHub main 2cd4cd4887254d31c88e6d59436b88c47b43fa1b.

## Observations

- Staffing policy v37, runtime v34 and dependency patch v35 are live. The health response reports the v37 content fingerprint dc14b8a87a629b0e.
- All 97 live sitemap pages returned HTTP 200 to Googlebot-labelled requests. Each supplied one H1, the matching canonical and no blocking indexing directive. A labelled request does not establish access from Google's actual IP addresses.
- Live robots.txt permits public crawling and identifies the HTTPS, non-www sitemap. Sitemap XML parses, has the correct namespace and contains 97 URLs.
- HTTP and www entry points resolve to the HTTPS, non-www homepage. A missing page returns a real 404.
- Public search tools surfaced directory profiles rather than the official domain. Those search tools are not a definitive inventory of Google's index or a reproduction of Bilal's Google results.
- Bilal supplied URL Inspection evidence: last crawl 3 December 2026, 03:02:13 (timezone not supplied); Googlebot smartphone; crawl allowed; successful fetch; indexing allowed; declared canonical https://orbilectseo.com/; Google-selected canonical the inspected URL. Discovery reports a temporary sitemap processing error. The top-level index status was not supplied.

## Changes

1. Canonical public pages consistently serve HTML for every Accept header. Supplemental Markdown remains available at dedicated /agent-markdown URLs, /agent-content and the existing read-only MCP tools. This avoids relying on proxy Vary: Accept, which Next.js omitted from prerendered HTML responses. No different content is served based on a crawler's user-agent. Supplemental /agent-content responses now carry noindex, matching supplemental static Markdown.
2. Sitemap dates for the six pages changed by v37 use the actual policy publication date. Unchanged article dates remain unchanged; deployment dates are not substituted for editorial changes.
3. Privacy/Terms search descriptions now mention their published staffing provisions, quarterly payments and information handling.
4. Added release identification and deployment checks. Added production crawl checks covering ordinary HTML link reachability for all 97 pages, indexing tags, canonical URLs, sitemap entries/dates, actual 404s, stable HTML and dedicated Markdown. Updated the earlier agent checks, whose /Accept/i test could wrongly pass on Accept-Encoding.

## Limits and next steps

These are verified crawl-signal and cache-correctness improvements, not a confirmed cause or guaranteed cure for absence from Google results. No current global crawl/indexing block was reproduced. Google's successful crawl also contradicts a blanket claim that Google cannot access this homepage.

After v38 deployment verifies, submit https://orbilectseo.com/sitemap.xml in the matching Search Console property and run a live homepage inspection, then request indexing. If the sitemap error remains, inspect the Sitemaps report's own status, last-read timestamp and detailed error. Correlate failed fetch timestamps with Hostinger access/security logs for verified Googlebot IPs rather than adding a spoofable user-agent exemption.

If the homepage is indexed but absent for the brand query, review Search Console Performance (query, page, country, device) and Removals/Manual Actions/Security Issues; no coding change can compel Google to rank or display a site for a specific query. Continue building useful original content and accurate external identity references. Do not create reviews, locations, certifications or backlinks merely to influence results.

Sources: Google Search technical requirements, https://developers.google.com/search/docs/essentials/technical ; Sitemaps report, https://support.google.com/webmasters/answer/7451001 (Temporary error); missing-page troubleshooting, https://support.google.com/webmasters/answer/7474347 . Google says a temporary sitemap processing issue may clear on retry; it is not by itself proof that the site's XML is invalid.
