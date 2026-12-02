import Image from "@/components/optimized-image";
import { Star } from "lucide-react";
import { reviewPlatforms } from "@/lib/review-platforms";
import { directoryEntries } from "./review-directory-data";
import styles from "./review-directory.module.css";

type Profile = { reviewUrl?: string };
type Card = { id: string; label: string; mark: string; href?: string; directory?: boolean; rating?: { value: number; count: number; checkedAt: string }; description: string };
const descriptions: Record<string, string> = {
  trustpilot: "Explore our Trustpilot profile and share your experience with Orbilect SEO.",
  designrush: "Discover Orbilect SEO on DesignRush and explore our agency profile.",
  techbehemoths: "Read client feedback about Orbilect SEO on TechBehemoths.",
  clutch: "Explore our services and company information on Clutch.",
  goodfirms: "Find Orbilect SEO on GoodFirms and share feedback about your project.",
  trustradius: "Explore the TrustRadius directory for business software and services.",
  rightfirms: "Visit our RightFirms profile to explore agency information and reviews.",
  techreviewer: "Explore Orbilect SEO’s company profile on Techreviewer.",
  truefirms: "Find our company profile and service information on TrueFirms.",
  smartcustomer: "Share your experience with Orbilect SEO on SmartCustomer.",
  findbestfirms: "Explore our digital services and agency profile on FindBestFirms.",
  selectedfirms: "Discover our agency profile and SEO services on SelectedFirms.",
  agencyspotter: "Explore Orbilect SEO’s agency profile on Agency Spotter.",
  trusteditfirms: "Find our services and company information on Trusted IT Firms.",
  agencylisted: "Discover Orbilect SEO’s agency listing on AgencyListed.",
  semfirms: "Explore our search marketing services and company profile on SEMfirms.",
};
const wordmarks = new Set(["trustpilot", "clutch", "goodfirms", "designrush", "techbehemoths", "trustradius", "google", "techreviewer", "truefirms", "smartcustomer", "agencyspotter", "findbestfirms", "semfirms", "trusteditfirms", "selectedfirms"]);
const leadingPlatforms = ["trustpilot", "clutch", "goodfirms"];


export default function ReviewDirectory({ profiles }: { profiles: Map<string, Profile> }) {
  const cards: Card[] = [
    ...reviewPlatforms.filter(p => p.id === "google" || p.id === "bing").map(p => ({
      id: p.id, label: p.label, mark: p.mark, href: profiles.get(p.id)?.reviewUrl,
      description: p.id === "google" ? "Find Orbilect SEO on Google and share feedback about your experience." : "Our Bing business profile link will appear here when it is available.",
    })),
    ...directoryEntries.filter(entry => entry.id !== "topdevelopers").map(entry => ({ ...entry, href: profiles.get(entry.id)?.reviewUrl ?? entry.href,
      directory: entry.directory && !profiles.get(entry.id)?.reviewUrl,
      description: descriptions[entry.id],
    })),
  ];
  cards.sort((a, b) => { const ai = leadingPlatforms.indexOf(a.id), bi = leadingPlatforms.indexOf(b.id); return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi); });
  return <>
    <ul className={styles.cards} data-reveal="off" role="list" aria-label="Review platforms and agency profiles">
      {cards.map(card => {
        const content = <>
          <div className={styles.cardTop}>
            <div className={styles.brand}>
              <span className={wordmarks.has(card.id) ? styles.wordmark : styles.mark}>
                <Image src={"/review-platforms/vector/" + card.id + ".svg"} alt="" width={wordmarks.has(card.id) ? 200 : 40} height={40} unoptimized />
              </span>
              <h3 className={wordmarks.has(card.id) ? styles.srOnly : styles.name}>{card.label}</h3>
            </div>
            {card.rating ? <span className={styles.rating} title={"Platform snapshot checked " + card.rating.checkedAt} aria-label={`${card.rating.value} out of 5, ${card.rating.count} review${card.rating.count === 1 ? "" : "s"}`}>
              <span><Star size={25} fill="currentColor" strokeWidth={0} aria-hidden="true" /><strong>{card.rating.value.toFixed(1)}</strong></span>
              <small>{card.rating.count} {card.rating.count === 1 ? "review" : "reviews"}</small>
            </span> : null}
          </div>
          <p className={styles.description}>{card.description}</p>
        </>;
        return <li key={card.id} id={"review-" + card.id} className={styles.card}>
          {card.href ? <a className={styles.cardLink} href={card.href} target="_blank" rel={card.directory ? "nofollow noopener noreferrer" : "noopener noreferrer"} aria-label={`Visit ${card.label}${card.directory ? " directory" : " profile for Orbilect SEO"} (opens in a new tab)`}>{content}</a>
            : <div className={styles.unavailable}>{content}</div>}
        </li>;
      })}
    </ul>
    <p className={styles.note}>Explore our profiles, read independent feedback, and share your experience. Ratings are platform-specific snapshots; visit the source for the latest score and review count.</p>
  </>;
}
