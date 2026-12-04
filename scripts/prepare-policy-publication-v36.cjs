// Run only after the requested pre-publication review and all listed decisions are resolved.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const input=process.argv[2];
if(!input)throw Error('Provide an actual approval JSON after legal/operational review. This script does not grant approval or deploy.');
const approval=JSON.parse(fs.readFileSync(path.resolve(input),'utf8'));
const required=['legalTextReviewed','providerCountriesVerified','retentionAndBackupsVerified','lawfulBasisAndTransferReview','accessControlsReviewed','acknowledgementMigrationApplied'];
if(approval.approved!==true || typeof approval.approvedBy!=='string' || !approval.approvedBy.trim() ||
 !Array.isArray(approval.unresolvedDecisions) || approval.unresolvedDecisions.length || required.some(key=>approval.decisions?.[key]!==true))throw Error('Publication remains blocked: approval or required decisions are missing. Do not mark unverified decisions as confirmed.');
const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const value=type=>parts.find(part=>part.type===type).value;
const date=value('year')+'-'+value('month')+'-'+value('day');
const files=['src/app/_legal/legal-page.tsx','src/lib/policies/staffing-content.ts','src/lib/policies/staffing-enquiry.ts','src/lib/site-identity.ts','src/lib/payment-policy.ts'];
const snapshots=Object.fromEntries(files.map(file=>[file,fs.readFileSync(path.join(root,file),'utf8')]));
const hash=createHash('sha256').update(date+JSON.stringify(snapshots)).digest('hex').slice(0,16);
const release={status:'published',version:'staffing-v36-'+hash,lastUpdated:date,termsVersion:'terms-v36-'+hash,privacyVersion:'privacy-v36-'+hash,acknowledgementVersion:'staffing-enquiry-v36-'+hash};
const archive=path.join(root,'docs/legal/archive',date+'-'+hash);fs.mkdirSync(archive,{recursive:true});
fs.writeFileSync(path.join(archive,'publication.json'),JSON.stringify({release,approvedBy:approval.approvedBy,decisions:approval.decisions,sourceSha256:hash},null,2)+'\n');
fs.writeFileSync(path.join(archive,'source-snapshot.json'),JSON.stringify(snapshots,null,2)+'\n');
fs.writeFileSync(path.join(root,'src/lib/policies/release.json'),JSON.stringify(release,null,2)+'\n');
console.log('Prepared approved policy date/version and immutable source snapshot. Rebuild, re-run checks, inspect the diff, then publish through the existing Git/Hostinger workflow. No push or deployment performed.');
