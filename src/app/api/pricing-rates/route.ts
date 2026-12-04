import { connection } from "next/server";
import { getPricingRates } from "@/lib/runtime/pricing-rates";

export async function GET() {
  await connection();
  try {
    const { data, stale } = await getPricingRates();
    return Response.json({ ...data, stale }, {
      headers: {
        "Cache-Control": stale ? "no-store" : "public, max-age=300",
        "X-Orbilect-Rates": stale ? "stale" : "fresh",
      },
    });
  } catch {
    // The existing client keeps displaying USD; never invent exchange rates.
    return Response.json({ error: "Exchange rates unavailable" }, {
      status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "30" },
    });
  }
}
