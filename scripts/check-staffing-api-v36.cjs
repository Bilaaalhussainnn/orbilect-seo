const assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),{randomUUID}=require('node:crypto');
const release=require('../src/lib/policies/release.json');
(async()=>{
 const stored=new Map();let simulateMissingColumn=false;
 const database=http.createServer(async(req,res)=>{
  let text='';for await(const chunk of req)text+=chunk;
  const input=text?JSON.parse(text):null;const url=new URL(req.url,'http://local');
  res.setHeader('content-type','application/json');
  if(req.method==='POST'){
   if(simulateMissingColumn&&input.policy_acknowledgement){res.statusCode=400;res.end('{"error":"missing migration"}');return;}
   if(stored.has(input.id)){res.end('[]');return;}
   const item={...input,created_at:new Date().toISOString(),inquiry_code:'TEST-'+stored.size,email_status:'accepted'};
   if(item.policy_acknowledgement)item.policy_acknowledgement=Object.fromEntries(Object.entries(item.policy_acknowledgement).reverse());
   stored.set(input.id,item);res.end(JSON.stringify([item]));return;
  }
  const id=url.searchParams.get('id')?.replace(/^eq\./,'');res.end(JSON.stringify(stored.has(id)?[stored.get(id)]:[]));
 });
 await new Promise(resolve=>database.listen(0,'127.0.0.1',resolve));
 const app=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','0'],{env:{...process.env,SUPABASE_URL:'http://127.0.0.1:'+database.address().port,SUPABASE_SECRET_KEY:'test-only',NAILA_SESSION_SECRET:'test-only-not-production'},stdio:['ignore','pipe','pipe']});
 let stderr='';app.stderr.on('data',chunk=>stderr+=chunk);
 const deadline=setTimeout(()=>{app.kill();database.closeAllConnections();},45000);
 try{
  const base=await new Promise((resolve,reject)=>{let output='';app.stdout.on('data',chunk=>{output+=chunk;const url=output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];if(url&&output.includes('Ready'))resolve(url);});app.on('exit',code=>reject(Error('App exited '+code+' '+stderr)));app.on('error',reject);});
  const ack={acknowledged:true,termsVersion:release.termsVersion,privacyVersion:release.privacyVersion,statementVersion:release.acknowledgementVersion};
  const lead={id:randomUUID(),source:'staffing-proposal',name:'Test Client',email:'test@example.com',phone:'+15551234567',website:'https://example.com',service:'Dedicated Offshore Staffing',message:'A scoped staffing enquiry',page:'/staffing',policyAcknowledgement:ack};
  const post=body=>fetch(base+'/api/inquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  let response=await post(lead);assert.equal(response.status,201,await response.clone().text());assert.equal((await response.json()).accepted,true);
  const row=stored.get(lead.id);assert.equal(row.policy_acknowledgement.kind,'staffing-enquiry-not-contract');assert.equal(row.policy_acknowledgement.termsVersion,release.termsVersion);assert.ok(row.created_at);assert.ok(!row.policy_acknowledgement.acceptedAt);
  response=await post(lead);assert.equal(response.status,200,'Idempotent retry supports reordered JSONB keys');await response.text();
  response=await post({...lead,id:randomUUID(),policyAcknowledgement:{...ack,acknowledged:false}});assert.equal(response.status,400);await response.text();
  response=await post({...lead,id:randomUUID(),policyAcknowledgement:{...ack,privacyVersion:'stale'}});assert.equal(response.status,400);await response.text();
  response=await post({...lead,id:randomUUID(),source:'contact-proposal',service:'Website Redesign',policyAcknowledgement:undefined});assert.equal(response.status,201,'Other service forms unchanged');await response.text();
  const callback={...lead,id:randomUUID(),source:'naila-callback',policyAcknowledgement:undefined};response=await post(callback);assert.equal(response.status,201);await response.text();assert.ok(!stored.get(callback.id).policy_acknowledgement,'Never invent a webform acknowledgement for chat');
  simulateMissingColumn=true;response=await post({...lead,id:randomUUID()});assert.equal(response.status,503,'Missing migration fails visibly instead of dropping version record');assert.equal((await response.json()).accepted,false);
  console.log('Passed staffing API: persisted exact acknowledgement/version with DB timestamp, JSONB-safe retry, missing/false/stale acknowledgement rejection, unchanged non-staffing enquiry, honest chat records and explicit migration failure.');
 }finally{clearTimeout(deadline);app.kill();database.closeAllConnections();await new Promise(resolve=>database.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
