import { readLimitedJson, IoLimitError } from "@/lib/runtime/bounded-io";
import { after } from "next/server";
import { notifyLead, parseLead, saveLead } from "../../../lib/leads/server";

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ accepted: false, error: "Expected a JSON request." }, { status: 415 });
  }

  let input: unknown;
  try {
    input = await readLimitedJson(request);
  } catch (error) {
    return Response.json({ accepted: false, error: "The request was invalid, too slow or too large." }, { status: error instanceof IoLimitError ? error.status : 400 });
  }

  let lead: ReturnType<typeof parseLead>;
  try {
    lead = parseLead(input);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Check your details and try again.";
    return Response.json({ accepted: false, error: message }, { status: 400 });
  }

  let saved: Awaited<ReturnType<typeof saveLead>>;
  try {
    saved = await saveLead(lead);
  } catch (error) {
    console.error("Lead save failed", lead.id, error instanceof Error ? error.message : "Unknown error");
    return Response.json({ accepted: false, error: "Lead storage is unavailable." }, { status: 503 });
  }

  const teamNotified = saved.emailStatus === "accepted";
  if (!teamNotified) after(() => notifyLead(lead.id).then(() => undefined));
  return Response.json(
    { accepted: true, id: lead.id, code: saved.code, teamNotified },
    { status: saved.isNew ? 201 : 200 },
  );
}
