export function GET() {
  return Response.json({ status: "ok", release: "reliability-v21", availabilityFix: "footer-v24" }, {
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
