import release from "../policies/release.json";
import { isStaffingService } from "../policies/staffing-enquiry";
import type { LeadSource } from "./sources";

const attempts = new WeakMap<HTMLFormElement, { body: string; id: string }>();

export async function submitLead(form: HTMLFormElement, source: LeadSource, page: string) {
  const fields = Object.fromEntries(new FormData(form));
  const acknowledgement = isStaffingService(String(fields.service ?? "")) ? { policyAcknowledgement: { acknowledged: fields.staffingAcknowledged === "on", termsVersion: release.termsVersion, privacyVersion: release.privacyVersion, statementVersion: release.acknowledgementVersion } } : {};
  const payload = { ...fields, ...acknowledgement, message: fields.message ?? fields.details ?? "", source, page };
  const body = JSON.stringify(payload);
  const prior = attempts.get(form);
  const id = prior?.body === body ? prior.id : crypto.randomUUID();
  attempts.set(form, { body, id });

  let response: Response;
  try {
    response = await fetch("/api/inquiries", {
      method: "POST",
      signal: AbortSignal.timeout(12_000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, id }),
    });
  } catch {
    throw new Error("The request could not reach us. Your details are still here.");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.accepted !== true) {
    if (response.status === 400 && typeof result?.error === "string") {
      throw new Error(result.error);
    }

    throw new Error("We couldn’t save your request right now. Your details are still here.");
  }

  attempts.delete(form);

  return "Thanks for reaching out to us, we'll be in touch with you in the next 24 hours.";
}
