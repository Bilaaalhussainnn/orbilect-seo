import Link from "next/link";
import ReviewDirectory from "@/app/reviews/review-directory";
import { configuredReviewProfiles } from "@/app/reviews/review-links";
import styles from "@/app/reviews/review-directory.module.css";

/** One server-rendered design for the homepage, services, contact and review directory. */
export default function ReviewSection({ directory = false, feedbackHref }: { directory?: boolean; feedbackHref?: string }) {
  const id = directory ? "review-platforms" : "seo-support";
  return <section id={id} className={styles.section} aria-labelledby={id + "-title"} data-shared-reviews="">
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <header className={styles.header}>
          <p className={styles.eyebrow} data-site-eyebrow="">Reviews &amp; reputation</p>
          <h2 id={id + "-title"}>Real experiences.<br /><span>Shared openly.</span></h2>
          <p>{directory
            ? "Explore Orbilect SEO on independent review platforms. Read client feedback, learn more about our work, or share your own experience."
            : "Get to know Orbilect SEO through independent agency profiles and client feedback. Explore our work, read the experiences behind the reviews, and decide what matters to your business."}</p>
        </header>
        <Link href={directory && feedbackHref ? feedbackHref : "/reviews"} prefetch={false} data-orbilect-cta="blue" className={styles.feedback}>
          <span data-orbilect-cta-icon="" aria-hidden="true" />{directory ? "Share your feedback" : "Explore our reviews"}
        </Link>
      </div>
      <div className={styles.scrolling}><ReviewDirectory profiles={configuredReviewProfiles()} /></div>
    </div>
  </section>;
}
