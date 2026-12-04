import policyRelease from "@/lib/policies/release.json";
import { connection } from "next/server";
import { randomUUID } from "node:crypto";

export async function GET() {
  // A static 200 cannot establish whether the current Node worker is responsive.
  await connection();
  const started = performance.now();
  const requestId = randomUUID();
  return Response.json({
    status: "ok", release: "reliability-v21", availabilityFix: "widgets-removed-v25",
    searchFix: "crawl-signals-v38", runtimeFix: "bounded-io-v34", securityFix: "dependency-pins-v35", policyRelease: policyRelease.version, policyDate: policyRelease.lastUpdated, policyContentVersion: policyRelease.contentVersion, checkedAt: new Date().toISOString(), requestId,
  }, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0", "CDN-Cache-Control": "no-store",
      "X-Robots-Tag": "noindex", "X-Orbilect-Request-Id": requestId,
      "Server-Timing": `health;dur=${(performance.now() - started).toFixed(2)}`,
    },
  });
}
