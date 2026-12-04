// Publication was requested by the user; this stamps the release, not an assertion of legal/operational certification.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const value=type=>parts.find(p=>p.type===type).value;
const date=value('year')+'-'+value('month')+'-'+value('day');
const files=['src/app/_legal/legal-page.tsx','src/lib/policies/staffing-content.ts','src/lib/site-identity.ts','src/lib/payment-policy.ts'];
const sources=Object.fromEntries(files.map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
const hash=createHash('sha256').update(date+JSON.stringify(sources)).digest('hex');
const release={status:'published',version:'staffing-v37',contentVersion:hash.slice(0,16),lastUpdated:date,termsVersion:'terms-staffing-v37-'+hash.slice(0,16),privacyVersion:'privacy-staffing-v37-'+hash.slice(0,16)};
fs.writeFileSync(path.join(root,'src/lib/policies/release.json'),JSON.stringify(release,null,2)+'\n');
const dir=path.join(root,'docs/legal/publications',date+'-'+hash.slice(0,16));fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'publication.json'),JSON.stringify({release,sourceSha256:hash,guideReference:'OS-STF-2026-1203',note:'Publication requested by user. This record does not certify provider regions, retention periods or other unverified operating facts.'},null,2)+'\n');
fs.writeFileSync(path.join(dir,'source-snapshot.json'),JSON.stringify(sources,null,2)+'\n');
console.log('Policy publication stamp: '+date+' / '+release.contentVersion+'. No push or deployment performed.');
