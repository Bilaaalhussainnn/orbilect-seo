const fs=require('node:fs'),path=require('node:path');
const release=require('../src/lib/policies/release.json');
if(release.status!=='published' && process.env.ORBILECT_POLICY_REVIEW!=='1'){
 console.error('Staffing policy v36 is a draft awaiting the requested pre-publication legal/operational review. Build for local review with ORBILECT_POLICY_REVIEW=1. Do not deploy this draft to main.');process.exit(1);
}
if(release.status==='published' && (!/^\d{4}-\d{2}-\d{2}$/.test(release.lastUpdated) || /review|draft/.test(release.termsVersion+release.privacyVersion)))throw Error('A published release needs the actual publication date and finalized version identifiers.');
console.log('Policy release: '+release.status+' '+release.version);
