import { staffingTermsSections } from "./staffing-content";

type Answer = { text: string; actions: {text: string; href: string}[] };
export function staffingPolicyAnswer(question: string, previous: string): Answer | undefined {
  question = question.toLowerCase();
  previous = previous.toLowerCase();
  const context = question + " " + previous;
  if (!/\b(?:staffing|offshor\w*|dedicated (?:team|specialist)|client group)\b/.test(context)) return;
  let id = "";
  let indexes: number[] = [];
  if (/\b(?:refund|reconcil\w*|acknowledg\w*)\b/.test(question) && /\b(?:when|how long|process|time|request|acknowledg\w*)\b/.test(question)) {
    id = "staffing-refunds"; indexes = [0,1];
  } else if (/\b(?:refund|settle\w*|cancel\w*|default|unpaid|month nine|nine months|9 months|penalt\w*|adjustment)\b/.test(question)) {
    if (/\b(?:notice|cure|days|overdue)\b/.test(question)) {id = "staffing-notice-default"; indexes = [0,1,2,3];}
    else {id = "staffing-settlement"; indexes = /\b(?:nine|9)\b/.test(question) ? [2,3,4] : [0,1,2,4];}
  } else if (/\btrial\w*\b/.test(question)) {
    id = "staffing-trial"; indexes = [0,1,2,3];
  } else if (/\b(?:bill\w*|payment|quarter\w*|arrears|monthly|prepay\w*)\b/.test(question)) {
    id = "staffing-payments"; indexes = [0,1,2,3];
  } else return;
  const section = staffingTermsSections.find(section => section[0] === id);
  if (!section) return;
  return { text: indexes.map(i => section[2][i]).filter(Boolean).join("\n\n"),
    actions: [{text:"Read the staffing terms",href:"/terms-and-conditions#"+id}] };
}
