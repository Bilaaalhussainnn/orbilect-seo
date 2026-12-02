import ReviewSection from "@/components/reviews/review-section";

/** Keep existing service-page imports while sharing the new static review section. */
export function ServicesReputationWalkthrough(_props: {
  offerings?: unknown;
  placement?: "services" | "contact" | "detail";
}) {
  return <ReviewSection />;
}
