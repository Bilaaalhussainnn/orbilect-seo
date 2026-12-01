/** Retired: no scripts, vendor requests, iframe documents or review data are served. */
const retired = new Set(["designrush", "trustpilot", "clutch", "truefirms", "smartcustomer"]);
export async function GET(_request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  return new Response(null, {
    status: retired.has(provider) ? 410 : 404,
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=86400",
      "X-Orbilect-Widget-Mode": "removed-v25",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
