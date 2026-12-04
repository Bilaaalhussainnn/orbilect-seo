import { staffingSupportFaqs } from "@/lib/customer-operations-faqs";
import styles from "../_home/editorial/editorial.module.css";

const faqs = [
  [
    "What roles can Orbilect SEO help us fill?",
    "We source SEO specialists, writers, paid media and social media marketers, designers, developers, analytics specialists, and digital operations staff. Share what you need done and we’ll help define the role."
  ],
  [
    "How much does a dedicated offshore specialist cost?",
    "Your quote depends on the role, experience level, working hours, and coverage. We confirm the fee, what it includes, and how it’s billed before you commit."
  ],
  [
    "How long does it take to find someone?",
    "Timing depends on the skills you need, candidate availability, and how quickly interviews and approvals can happen. We agree on an estimated schedule after reviewing your brief."
  ],
  [
    "How do you screen and shortlist candidates?",
    "We research the market, post the role, review applications, assess practical skills, and interview suitable candidates. You receive a shortlist with relevant assessment notes."
  ],
  [
    "Can we interview candidates and make the final choice?",
    "Yes. You can interview the finalists, ask them about their work, and decide who joins your team."
  ],
  [
    "Can our specialist work during US business hours?",
    "Tell us your time zone and how much overlap you need. We confirm the schedule and candidate availability before you make a selection."
  ],
  [
    "Where will the specialist work?",
    "Specialists work in Karachi, Pakistan. The staffing agreement requires approved workstations and production-floor device/paper restrictions, with necessary controlled exceptions documented and approved."
  ],
  [
    "Can we work directly with our specialist?",
    "Yes. Your designated team can communicate directly with the specialist about priorities, feedback, and approvals. We agree on the channels and working routine during onboarding."
  ],
  [
    "How do we control access to our tools and client data?",
    "You authorize the accounts and permissions needed for the role. We agree on any handling restrictions before work starts and coordinate access removal when it’s no longer needed."
  ],
  [
    "What if the specialist isn’t the right fit or we need to end the engagement?",
    "Tell us what isn’t working so we can review the issue with you. Any replacement, notice, billing, and handover arrangements follow the signed staffing agreement."
  ],
  ["How are annual staffing fees billed?", "The paid term is 12 calendar months with four payments quarterly in arrears, each for three completed service months on the dates agreed in Schedule A. Published monthly equivalents are estimates, not monthly invoices or annual prepayment."],
  ["Can each brand or division receive another seven-day trial?", "No. One approved trial per client group applies across all Orbilect brands, products and services. It uses existing available workforce for seven consecutive calendar days, up to 40 scheduled hours for one specialist, and never converts automatically to a paid contract."],
  ["Is cancellation notice the same as the payment cure period?", "No. Ordinary cancellation needs at least 30 calendar days’ written notice. Undisputed overdue invoices have a separate ten-calendar-day cure period, subject to approved written extensions and mandatory requirements."],
  ["How is the closing staffing settlement calculated?", "Earned base plus one applicable capped adjustment, approved extras and taxes, less credits and verified payments. Ordinary two-month and default three-month adjustments are alternatives, each capped by the remaining unearned annual fixed-base commitment. Quarterly arrears commonly produces a closing invoice. Existing contracts and mandatory rights remain effective."],
  ["How do you handle staffing refund requests?", "Email refunds@orbilectseo.com with evidence and agreement/invoice references. Finance provides a written reconciliation. Targets: acknowledgement within two working days, decision or substantive update within ten working days after necessary evidence is available, and initiation of an approved refund within 14 calendar days of written approval or sooner where required."],
  ["Does zero avoidable downtime guarantee uninterrupted service?", "No. It is an operational target during contracted coverage. Working hours, backup, replacements, escalation and any service credits depend on the signed scope; one specialist does not provide 24/7 coverage."],
  ...staffingSupportFaqs.map(({ question, answer }) => [question, answer]),
];

export function StaffingFaq() {
  return (
    <section id="staffing-faqs" className={styles.faqs} aria-labelledby="staffing-faq-heading">
      <div className={[styles.container, styles.faqLayout].join(" ")}>
        <div className={styles.faqIntro}>
          <p data-site-eyebrow="" data-reveal="off">{"Staffing faqs"}</p>
          <h2 data-site-heading="" id="staffing-faq-heading"><span>Staffing</span><br />frequently asked questions</h2>
          <div className={styles.introCard}>
            <h3>Before you hire</h3>
            <p>Find out how we shortlist candidates, what your quote covers, and how your specialist works with your team.</p>
          </div>
        </div>
        <div className={styles.questions}>
          {faqs.map(([question, answer], index) => (
            <details key={question} name="orbilect-staffing-faq" open={index === 0}>
              <summary>{question}<span className={styles.toggle} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
