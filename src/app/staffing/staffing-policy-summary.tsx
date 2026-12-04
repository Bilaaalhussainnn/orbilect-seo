import Link from "next/link";
import styles from "./offshore-sections.module.css";
import extra from "./staffing-policy-summary.module.css";

export function StaffingPolicySummary() {
  return <section className={styles.light} id="staffing-arrangements" aria-labelledby="staffing-arrangements-title">
    <div className={styles.wrap}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Before you commit</p>
        <h2 id="staffing-arrangements-title">Clear staffing <span>arrangements</span></h2>
        <p>ORBILECT LABS (PRIVATE) LIMITED supplies staffing under the Orbilect SEO brand. Specialists work in Karachi, Pakistan only. Your signed schedules define the actual role, capacity and coverage.</p>
      </header>
      <div className={extra.grid}>
        <article><h3>Annual scope, quarterly arrears</h3><p>Paid engagements run for 12 calendar months. Four payments cover three completed service months each on agreed dates. Monthly-equivalent prices are estimates, not monthly billing or annual prepayment.</p></article>
        <article><h3>One approved trial per client group</h3><p>Across all Orbilect brands, products and services: seven consecutive calendar days, up to 40 scheduled hours for one existing available specialist. No newly recruited dedicated hire and no automatic paid conversion.</p></article>
        <article><h3>Separate notice and cure periods</h3><p>Ordinary cancellation needs at least 30 calendar days’ written notice. An undisputed overdue invoice has a separate ten-calendar-day cure period, subject to written extensions and mandatory requirements.</p></article>
        <article><h3>A documented closing settlement</h3><p>Earned fees plus one applicable capped adjustment, approved extras and taxes, less credits and verified payments. Ordinary two-month and default three-month adjustments are alternatives. Quarterly arrears commonly results in a closing invoice.</p></article>
      </div>
      <p className={extra.links}><Link href="/terms-and-conditions#staffing-and-delivery">Staffing Terms</Link> · <Link href="/privacy-policy#offshore-staffing-privacy">Staffing Privacy</Link> · <Link href="/terms-and-conditions#staffing-settlement">Settlement and refunds</Link></p>
      <p className={extra.note}>An enquiry is not a staffing contract. Separate signed terms govern appointment, trial approval, deliverable ownership, access and any regulated work. Existing contracts are not changed by a website update.</p>
    </div>
  </section>;
}
