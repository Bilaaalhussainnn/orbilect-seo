export function GET() {
  return Response.json({ status: "ok", release: "reliability-v21", availabilityFix: "widgets-removed-v25" }, {
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
