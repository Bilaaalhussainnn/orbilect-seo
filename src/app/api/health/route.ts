export function GET() {
  return Response.json({ status: "ok", release: "reliability-v21", availabilityFix: "widgets-removed-v25", runtimeFix: "bounded-io-v33" }, {
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
