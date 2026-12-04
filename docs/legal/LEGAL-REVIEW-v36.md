# Orbilect SEO staffing policy update — legal review

**Status: completed draft; not published, pushed or redeployed.** Prepared from GitHub main commit `3a7a457` and the supplied Staffing NDA and 1,000 Staffing FAQs. The NDA's numbered staffing clauses take priority over FAQ summaries. Existing contracts are not amended by this draft.

## Confirmed by Bilal

- Specialists work in **Karachi, Pakistan only**.
- Keep the NDA's contractual client incident notice: without undue delay, no later than 24 hours after awareness of a suspected material compromise; shorter mandatory deadlines prevail.
- Keep refund operational targets: acknowledgement within two working days; decision/substantive update within ten working days after necessary evidence; initiate an approved refund within 14 calendar days of written approval or sooner where required.

## Completed changes

| Area | Before | Draft outcome |
| --- | --- | --- |
| Entity | Orbilect brand / contracting entity deferred | ORBILECT LABS (PRIVATE) LIMITED identified from the NDA, with Karachi delivery address; brand distinguished from legal entity |
| Staffing billing | Monthly invoicing / annual rate wording | 12 calendar months; four quarterly payments in arrears for three completed service months, on expressly agreed dates |
| Trial | No consolidated staffing-specific explanation | One client-group allowance across Orbilect brands/products/services; existing workforce; seven consecutive days; up to 40 scheduled hours; one specialist; no automatic paid conversion |
| Exit/default | One-month notice and blanket unused-prepayment refund | At least 30 calendar days' ordinary written notice; separate ten-calendar-day payment cure; notice, approved extensions, genuine disputes and mandatory requirements preserved |
| Settlement | Unused prepaid months refunded without early-exit adjustment | NDA 7.2–7.7 formula and examples, with alternative capped B2/B3 adjustments and no double recovery |
| Privacy | Commercial fees/refund provisions mixed into Privacy | Information categories, purposes, responsible roles, recipients, Karachi access, retention criteria, security, rights, incident handling and approved AI use; fee obligations in Terms |
| Consistency | Pricing and Naila repeated older staffing promises | Pricing FAQ, staffing summaries/FAQs, CTA paths and Naila answers aligned |
| Forms | No staffing-specific acknowledgement/version record | Scoped enquiry acknowledgement, policy links and server-validated version record; not a contract signature, marketing opt-in or blanket privacy consent |

The existing legal hero, layout, sidebar, heading treatment and typography remain. Thirty-one unrelated legal sections are preserved without content changes. The general non-staffing project/recurring/refund terms remain, with explicit staffing carve-outs. The review draft labels its date as proposed; publication preparation stamps the actual approval/publication date and finalized version IDs.

## Settlement to review

For the affected capacity: **M** = monthly-equivalent fixed seat/support base; **E** = earned base through effective end, including unpaid and prorated service; **R** = unearned annual fixed-base remainder. For a constant seat, R = max(0, 12 × M − E); changed rates/capacity use the accepted schedule.

- Ordinary client exit: **B2 = min(2 × M, R)**.
- Uncured payment default termination: **B3 = min(3 × M, R)**, instead of B2.
- **F = E + one applicable adjustment + approved extras/tax − agreed credits**.
- With verified payments P: **refund = max(0, P − F)**; **amount due = max(0, F − P)**.

At nine completed months, M = $1,500 gives E = $13,500 and B3 = $4,500. With P = $9,000, $9,000 remains due. Actual earned cure-period days change E and R. This is a default example, not a universal ban on refunds after month nine. Billing errors, provider breach, unavailable contracted services, credits and mandatory rights remain reviewable. No cumulative B2+B3, duplicate notice/unpaid-period charge, or full remaining-term acceleration on top of an adjustment is introduced.

## Exact unresolved decisions before publication

| Needed confirmation | Why it is still open / required action |
| --- | --- |
| Actual providers and data-storage/support countries | Hostinger hosting is established; Supabase/Resend integrations exist in code. Live feature enablement, storage regions, recruitment/workforce/project/payment providers and any onward access are not verified. Karachi-only staffing does not establish where provider servers/support are located. Confirm the actual data map and disclosures. |
| Retention, deletion and backup operations | The draft uses purpose-based criteria and the NDA's 30-day return/deletion duty with lawful-retention/backup limits. Confirm record-specific candidate, workforce, billing, acknowledgement and backup schedules and that operational deletion can meet those duties. No invented numeric period was added. |
| Applicable privacy requirements and transfer arrangements | Confirm the jurisdictions served, purpose-specific lawful grounds, relevant rights/complaint contacts, and any required DPA/transfer/healthcare arrangements. No governing law, adequacy finding, universal transfer instrument, DPO or certification has been invented. Governing-law/venue fields still must be completed in each signed Schedule A. |
| Access-control readiness and legal approval | Confirm required named-account/MFA/access/revocation and production-floor safeguards actually operate for assignments. Counsel should review the B2/B3 adjustment and notice/default process under the applicable law. Contractual safeguard requirements are not claims of certification or breach impossibility. |
| Apply the additive database migration | `supabase/migrations/20261204000000_staffing_policy_acknowledgement.sql` must run before the new form/server code. No live database access was available. Missing migration produces a visible storage failure; the code does not silently discard a version record. |

The supplied NDA PDF has unrelated real-estate proposal text overlaid on its pages. Its numbered staffing clauses were used, but the master NDA should be regenerated cleanly before it is used for signatures. This draft does not silently fix or replace the NDA itself.

## Records and release safeguards

The staffing webform checkbox is unchecked by default and records an enquiry acknowledgement only. Server validation rejects missing, false or stale-version acknowledgement data. The record contains the exact statement and policy version IDs; the database's existing `created_at` supplies receipt time. It does not prove actual reading or replace authorized signing of completed contract schedules. Chat callbacks do not receive a fabricated webform acknowledgement. Non-staffing enquiries remain supported without this staffing acknowledgement.

The migration adds one nullable JSONB column, retains existing RLS/service-role access, and does not change old enquiry data or grant public access. Idempotent retries support JSONB key reordering. Existing published policy text is archived for comparison. Publication preparation generates final policy identifiers and an immutable source snapshot after approval; production builds stop while this release is a draft unless explicitly running local review mode.

## Verification

Build/TypeScript, staffing clause/preservation tests, live local API tests with a mock database, 97-page SEO/canonical/schema checks, security dependency checks, runtime fault isolation, Naila recovery and availability/MCP checks have passed. Browser checks passed at widths 320, 768 and 1440 for Privacy, Terms and Staffing: no horizontal overflow, one H1, five unique policy-anchor targets, unchecked acknowledgement, native validation, versioned payload and staffing contact prefill. The existing 35 Naila flows / 85 visitor turns also passed with the direct-Node test alias preload. No actual client information was submitted during tests.

## Legal reference check

The draft distinguishes own-purpose handling from client-instructed processing and avoids treating an NDA as a substitute for required data terms. These references are review aids, not a declaration that a particular jurisdiction applies or that Orbilect has achieved certification:

- ICO: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/controllers-and-processors/controllers-and-processors/how-do-you-determine-whether-you-are-a-controller-or-processor/
- ICO privacy information: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/
- ICO international transfers: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-guide-to-international-transfers
- HHS business associate contracts: https://www.hhs.gov/hipaa/for-professionals/covered-entities/sample-business-associate-agreement-provisions/index.html

## Next step

Review the full wording in the accompanying HTML. Resolve the items above and approve the final wording before publication. GitHub write credentials are not available in this execution environment; after approval, the existing VS Code/Git route can push the finalized source and trigger Hostinger. This review package does not push to main or redeploy.
