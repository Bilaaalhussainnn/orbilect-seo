import release from "./release.json";

export const staffingAcknowledgement = "I understand this is a staffing enquiry, not an accepted trial or annual contract. I have reviewed the staffing Terms. The Privacy Policy explains how my enquiry information is handled.";
export const isStaffingService = (service: string) => service === "Dedicated Offshore Staffing" || /Staffing$/.test(service);

export type StaffingAcknowledgement = {
  kind: "staffing-enquiry-not-contract";
  termsVersion: string;
  privacyVersion: string;
  statementVersion: string;
  statement: string;
};

export function parseStaffingAcknowledgement(input: Record<string, unknown>): StaffingAcknowledgement {
  const supplied = input.policyAcknowledgement;
  if (!supplied || typeof supplied !== "object" || Array.isArray(supplied)) throw Error("Review the staffing information and acknowledge this enquiry before submitting.");
  const value = supplied as Record<string, unknown>;
  if (value.acknowledged !== true || value.termsVersion !== release.termsVersion ||
      value.privacyVersion !== release.privacyVersion || value.statementVersion !== release.acknowledgementVersion) {
    throw Error("The staffing policy version changed. Reload the page, review the information and submit again.");
  }
  // No client timestamp, acceptance of an annual contract, marketing consent or device fingerprint.
  // The database-created enquiry timestamp records receipt of this acknowledgement.
  return { kind: "staffing-enquiry-not-contract", termsVersion: release.termsVersion,
    privacyVersion: release.privacyVersion, statementVersion: release.acknowledgementVersion,
    statement: staffingAcknowledgement };
}
