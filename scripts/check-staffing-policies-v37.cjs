const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {load,root}=require('./legal-review-loader-v36.cjs');
const {getLegalSections}=load('src/app/_legal/legal-page.tsx');
const {staffingPolicyTables}=load('src/lib/policies/staffing-content.ts');
const old=require('../docs/legal/archive/pre-staffing-policies-2026-11-28.json');
const current={privacy:getLegalSections('privacy'),terms:getLegalSections('terms')};
const changed={privacy:new Set(['who-we-are','investment-and-promotions','offshore-staffing-privacy','security','platforms-and-communications','purposes','changes']),terms:new Set(['agreement','staffing-and-delivery','offshore-staffing-terms','fees','recurring-and-late-payments','refunds','privacy-and-updates'])};
let unchanged=0;
for(const kind of ['privacy','terms']){
 const ids=current[kind].map(s=>s[0]);assert.equal(new Set(ids).size,ids.length);
 for(const section of old[kind])if(!changed[kind].has(section[0])){assert.equal(JSON.stringify(current[kind].find(s=>s[0]===section[0])),JSON.stringify(section),kind+' '+section[0]);unchanged++;}
}
const terms=JSON.stringify(current.terms),privacy=JSON.stringify(current.privacy);
for(const phrase of ['12 calendar months','QUARTERLY IN ARREARS','30 calendar days','TEN-CALENDAR-DAY','B2 = min(2 × M, R)','B3 = min(3 × M, R)','Refund = max(0, P − F)','$9,000 remains due','two working days','ten working days','14 calendar days','existing available','40 scheduled','reserve the right','without seeking individual approval','info@orbilectseo.com','160','1,920','23,920','training','permanent webcam'])assert.ok((terms+' '+privacy).toLowerCase().includes(phrase.toLowerCase()),phrase);
for(const bad of ['monthly invoicing','refund the nine unused months','we refund unused prepaid months','policy_acknowledgement','terms-staffing-v36-review'])assert.ok(!(terms+' '+privacy).includes(bad),bad);
for(const phrase of ['Karachi','documented instructions','24 hours','backup','public or unapproved AI','required','latest'])assert.ok(privacy.toLowerCase().includes(phrase.toLowerCase()),phrase);
assert.equal(staffingPolicyTables['staffing-guide-prices'][0].rows.length,12);
const defaults=staffingPolicyTables['staffing-settlement-examples'][0].rows;
const n=x=>Number(x.replace(/[$,]/g,''));
for(const row of defaults){const e=n(row[1]),p=n(row[2]),b=n(row[3]);assert.equal(n(row[4]),e+b-p);assert.ok(b<=Math.max(0,18000-e));}
for(const row of staffingPolicyTables['staffing-settlement-examples'][1].rows){const month=Number(row[0].match(/\d+/)[0]);const e=1500*month,r=Math.max(0,18000-e);assert.equal(n(row[1]),Math.max(0,18000-e-Math.min(3000,r)));assert.equal(n(row[2]),Math.max(0,18000-e-Math.min(4500,r)));}
assert.equal(require('../src/lib/policies/release.json').status,'published');
const pkg=require('../package.json');assert.ok(!pkg.scripts.prebuild.includes('check-policy-release-v36'),'No draft build lock');
const server=fs.readFileSync(path.join(root,'src/lib/leads/server.ts'),'utf8');assert.ok(!server.includes('policy_acknowledgement'),'No new database schema dependency');
assert.ok(!fs.existsSync(path.join(root,'supabase/migrations/20261204000000_staffing_policy_acknowledgement.sql')),'No migration required');
console.log(JSON.stringify({release:'staffing-v37',termsSections:current.terms.length,privacySections:current.privacy.length,unchangedOtherSections:unchanged,guidePlanningRows:12,settlementArithmetic:'passed',existingDatabaseSchema:true,draftLock:false}));
