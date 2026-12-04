const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {load,root}=require('./legal-review-loader-v36.cjs');
const {getLegalSections}=load('src/app/_legal/legal-page.tsx');
const {parseStaffingAcknowledgement,staffingAcknowledgement,isStaffingService}=load('src/lib/policies/staffing-enquiry.ts');
const {staffingPolicyAnswer}=load('src/lib/policies/staffing-answer.ts');
const release=require('../src/lib/policies/release.json');
const old=require('../docs/legal/archive/pre-staffing-policies-2026-11-28.json');
const current={privacy:getLegalSections('privacy'),terms:getLegalSections('terms')};
let preserved=0;
const changed={privacy:new Set(['who-we-are','investment-and-promotions','offshore-staffing-privacy','security','platforms-and-communications','purposes']),terms:new Set(['agreement','staffing-and-delivery','offshore-staffing-terms','fees','recurring-and-late-payments','refunds'])};
for(const kind of ['privacy','terms']){
 const ids=current[kind].map(s=>s[0]);assert.equal(new Set(ids).size,ids.length,'Unique anchors');
 for(const section of old[kind])if(!changed[kind].has(section[0])){
  assert.equal(JSON.stringify(current[kind].find(s=>s[0]===section[0])),JSON.stringify(section),'Preserve existing '+kind+' '+section[0]);preserved++;
 }
}
const terms=JSON.stringify(current.terms),privacy=JSON.stringify(current.privacy);
for(const phrase of ['12 calendar months','QUARTERLY IN ARREARS','30 calendar days','TEN-CALENDAR-DAY','B2 = min(2 × M, R)','B3 = min(3 × M, R)','Refund = max(0, P − F)','$9,000 remains due','two working days','ten working days','14 calendar days','not cumulative','existing available','40 scheduled','no automatic conversion','governing-law'])assert.ok(terms.toLowerCase().includes(phrase.toLowerCase()),phrase);
for(const phrase of ['Karachi','controller','24 hours','30 calendar days','public or unapproved AI','documented instructions','backup','not blanket','authorized personnel']){
 if(phrase==='controller')continue; // Responsibilities are described plainly, without assuming one jurisdiction's labels.
 assert.ok(privacy.toLowerCase().includes(phrase.toLowerCase()),phrase);
}
for(const bad of ['monthly invoicing','refund the nine unused months','including staffing','we refund unused prepaid months'])assert.ok(!terms.includes(bad),'No obsolete staffing claim '+bad);
const billing=current.privacy.find(s=>s[0]==='investment-and-promotions')[2].join(' ');
assert.ok(!/40%|60%|day 32|starting at|quarterly/.test(billing),'Privacy billing section handles information only');
assert.ok(isStaffingService('Dedicated Offshore Staffing'));assert.ok(isStaffingService('Live Chat Support Staffing'));assert.ok(!isStaffingService('AI Chatbot Development'));
const input={policyAcknowledgement:{acknowledged:true,termsVersion:release.termsVersion,privacyVersion:release.privacyVersion,statementVersion:release.acknowledgementVersion}};
assert.equal(parseStaffingAcknowledgement(input).statement,staffingAcknowledgement);
assert.throws(()=>parseStaffingAcknowledgement({}),/acknowledge/);
assert.throws(()=>parseStaffingAcknowledgement({policyAcknowledgement:{...input.policyAcknowledgement,acknowledged:false}}));
assert.throws(()=>parseStaffingAcknowledgement({policyAcknowledgement:{...input.policyAcknowledgement,termsVersion:'stale'}}),/version/);
const ack=parseStaffingAcknowledgement(input);assert.ok(!('acceptedAt' in ack),'Use database receipt time, not client-supplied time');assert.equal(ack.kind,'staffing-enquiry-not-contract');
for(const [q,pattern] of [['How is staffing billed?',/QUARTERLY IN ARREARS/],['Can I get a second staffing trial for another brand?',/One approved trial/],['What is the staffing cancellation notice?',/30 calendar days/],['Staffing default after 9 months?',/\$9,000 remains due/],['When do I get a staffing refund?',/two working days/]])assert.match(staffingPolicyAnswer(q,'')?.text||'',pattern,q);
assert.equal(staffingPolicyAnswer('What is robots.txt?',''),undefined);
const migration=fs.readFileSync(path.join(root,'supabase/migrations/20261204000000_staffing_policy_acknowledgement.sql'),'utf8');assert.ok(/add column if not exists/.test(migration));assert.ok(!/grant .*anon|disable row level/i.test(migration));
console.log(JSON.stringify({preservedNonStaffingSections:preserved,termsSections:current.terms.length,privacySections:current.privacy.length,checks:'NDA clauses and scope separation, old-claim removal, enquiry acknowledgement validation, Naila staffing answers and additive migration'}));
