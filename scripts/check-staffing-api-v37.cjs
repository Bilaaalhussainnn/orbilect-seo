const assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),{randomUUID}=require('node:crypto');
(async()=>{
 const stored=new Map();
 const database=http.createServer(async(req,res)=>{
  let text='';for await(const chunk of req)text+=chunk;
  const input=text?JSON.parse(text):null;const url=new URL(req.url,'http://local');
  res.setHeader('content-type','application/json');
  if(req.method==='POST'){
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
  const lead={id:randomUUID(),source:'staffing-proposal',name:'Test Client',email:'test@example.com',phone:'+15551234567',website:'https://example.com',service:'Dedicated Offshore Staffing',message:'A scoped staffing enquiry',page:'/staffing'};
  const post=body=>fetch(base+'/api/inquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  let response=await post(lead);assert.equal(response.status,201,await response.clone().text());assert.equal((await response.json()).accepted,true);
  const row=stored.get(lead.id);assert.ok(row.created_at);assert.ok(!('policy_acknowledgement' in row),'No new database column');
  response=await post(lead);assert.equal(response.status,200,'Idempotent retry supports reordered JSONB keys');await response.text();
  response=await post({...lead,id:randomUUID(),source:'contact-proposal',service:'Website Redesign',policyAcknowledgement:undefined});assert.equal(response.status,201,'Other service forms unchanged');await response.text();
  const callback={...lead,id:randomUUID(),source:'naila-callback',policyAcknowledgement:undefined};response=await post(callback);assert.equal(response.status,201);await response.text();assert.ok(!stored.get(callback.id).policy_acknowledgement,'Never invent a webform acknowledgement for chat');
  assert.ok([...stored.values()].every(row=>!('policy_acknowledgement' in row)));
  const health=await fetch(base+'/api/health').then(r=>r.json());assert.equal(health.policyRelease,'staffing-v37');
  console.log('Passed v37 staffing API: existing-schema enquiry save, idempotent retry, non-staffing and chat compatibility, no migration/new column, and policy release health marker.');
 }finally{clearTimeout(deadline);app.kill();database.closeAllConnections();await new Promise(resolve=>database.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
