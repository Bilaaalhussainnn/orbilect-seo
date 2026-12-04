import { boundedFetch } from "./bounded-io";

const currencies = ["CAD", "AUD", "QAR", "GBP", "PKR"] as const;
export type PricingRates = { date: string; rates: Record<string, number> };
type Result = { data: PricingRates; stale: boolean };

// Per Node worker. Never cache visitor messages, contact data or mutation results.
export function createPricingRatesCache(
  load: () => Promise<PricingRates>,
  now: () => number = Date.now,
) {
  let cached: { data: PricingRates; at: number } | undefined;
  let pending: Promise<Result> | undefined;
  let retryAt = 0;
  const freshFor = 86_400_000;
  const staleFor = 7 * freshFor;
  const backoff = 30_000;
  const fallback = (): Result => {
    if (cached && now() - cached.at < staleFor) return { data: cached.data, stale: true };
    throw Error("Exchange rates unavailable");
  };
  return async function getRates(): Promise<Result> {
    if (cached && now() - cached.at < freshFor) return { data: cached.data, stale: false };
    if (pending) return pending;
    if (now() < retryAt) return fallback();
    pending = Promise.resolve().then(load).then(data => {
      cached = { data, at: now() };
      retryAt = 0;
      return { data, stale: false };
    }).catch(() => {
      retryAt = now() + backoff;
      return fallback();
    }).finally(() => { pending = undefined; });
    return pending;
  };
}

export const getPricingRates = createPricingRatesCache(async () => {
  const response = await boundedFetch("https://open.er-api.com/v6/latest/USD", {
    cache: "no-store",
  }, { timeoutMs: 3000, maxBytes: 65_536 });
  if (!response.ok) throw Error("Rate request failed");
  const data = await response.json();
  const timestamp = data.time_last_update_unix;
  // Old or future-dated provider data must not acquire a fresh seven-day lifetime.
  if (data.result !== "success" || data.base_code !== "USD" ||
      !Number.isFinite(timestamp) || timestamp * 1000 < Date.now() - 172_800_000 ||
      timestamp * 1000 > Date.now() + 300_000 ||
      currencies.some(code => !Number.isFinite(data.rates?.[code]) || data.rates[code] <= 0)) {
    throw Error("Invalid rate data");
  }
  return {
    date: new Date(timestamp * 1000).toISOString().slice(0, 10),
    rates: Object.fromEntries(currencies.map(code => [code, data.rates[code]])),
  };
});
