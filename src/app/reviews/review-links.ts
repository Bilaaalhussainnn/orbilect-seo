import "server-only";
import { googleBusinessProfileUrl, reviewPlatforms } from "@/lib/review-platforms";

type ReviewProfile = { reviewUrl?: string };

function validUrl(value: unknown, hosts: readonly string[], allowSubdomains = false) {
  if (typeof value !== "string") return;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" && !parsed.username && !parsed.password && !parsed.port &&
        hosts.some(host => host === parsed.hostname || (allowSubdomains && parsed.hostname.endsWith("." + host)))) {
      return parsed.href;
    }
  } catch {}
}

export function configuredReviewProfiles() {
  const profiles = new Map<string, ReviewProfile>([["google", { reviewUrl: googleBusinessProfileUrl }]]);
  try {
    const input = JSON.parse(process.env.ORBILECT_REVIEW_PROFILES ?? "{}");
    for (const { id, domains } of reviewPlatforms) {
      const entry = input?.[id];
      const reviewUrl = validUrl(entry?.reviewUrl, domains, true);
      if (!reviewUrl) continue;
      profiles.set(id, { reviewUrl });
    }
  } catch {}
  return profiles;
}
