const {spawn}=require('node:child_process');
const http=require('node:http'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
(async()=>{
 const db=http.createServer((req,res)=>{req.resume();res.writeHead(200,{'content-type':'application/json'});res.write('{');});
 await new Promise(r=>db.listen(0,'127.0.0.1',r));
 const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','0'],{
  env:{...process.env,NAILA_SESSION_SECRET:'test-only-not-a-real-secret',SUPABASE_URL:'http://127.0.0.1:'+db.address().port,SUPABASE_SECRET_KEY:'test-only',NAILA_HUMAN_CHAT_ENABLED:'1',NAILA_WEEKLY_REPORTS_ENABLED:'0',NAILA_VISITS_ENABLED:'0'},stdio:['ignore','pipe','pipe']});
 let logs=''; server.stderr.on('data',b=>logs+=b);
 const timeout=setTimeout(()=>{server.kill();db.closeAllConnections();},60000);
 try{
  const base=await new Promise((resolve,reject)=>{let out='';server.stdout.on('data',b=>{out+=b;const url=out.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];if(url&&out.includes('Ready'))resolve(url);});server.on('error',reject);server.on('exit',c=>reject(Error('Exit '+c+' '+logs)));});
  const headers={'content-type':'application/json',origin:'https://orbilectseo.com','sec-fetch-site':'same-origin'};
  const post=(path,input)=>fetch(base+path,{method:'POST',headers,body:JSON.stringify(input),signal:AbortSignal.timeout(12000)});
  // Warm production chunks before measuring resource isolation.
  await (await fetch(base+'/contact')).text();
  const healthA=await fetch(base+'/api/health').then(r=>r.json());
  const healthB=await fetch(base+'/api/health').then(r=>r.json());
  assert.notEqual(healthA.requestId,healthB.requestId,'Health executes on each request');
  const stalled=Array.from({length:8},()=>post('/api/naila',{action:'human-status',chatId:randomUUID()}));
  const measurements=[];
  await Promise.all(Array.from({length:48},async(_,i)=>{
   const path=['/','/contact','/api/health'][i%3];const start=performance.now();const r=await fetch(base+path,{signal:AbortSignal.timeout(6000)});await r.text();
   assert.equal(r.status,200,path);measurements.push(performance.now()-start);
  }));
  for(const result of await Promise.all(stalled)){assert.equal(result.status,503,'Slow provider returns explicit failure');await result.text();}
  const chat=await post('/api/naila',{action:'message',text:'What is technical SEO?',chatId:randomUUID()});assert.equal(chat.status,200);assert.ok((await chat.json()).text,'Offline curated chat still works');
  const saved=await post('/api/inquiries',{id:randomUUID(),source:'naila-callback',name:'Test Customer',email:'test@example.com',phone:'',website:'',service:'On-page SEO',message:'Test request',page:'/'});
  assert.equal(saved.status,503);assert.equal((await saved.json()).accepted,false,'Never acknowledge an unsaved lead');
  async function slowBody(path){
   return new Promise((resolve,reject)=>{const start=performance.now();const req=http.request(base+path,{method:'POST',headers},res=>{res.resume();res.on('end',()=>{assert.equal(res.statusCode,408,path);assert.ok(performance.now()-start<7000);req.destroy();resolve();});});req.on('error',reject);req.setTimeout(8000,()=>req.destroy(Error('Slow upload did not time out')));req.write('{');});
  }
  await Promise.all(['/api/naila','/api/inquiries','/mcp'].map(slowBody));
  assert.equal((await fetch(base+'/api/health').then(r=>r.json())).runtimeFix,'bounded-io-v34');
  const report={publicRequests:measurements.length,concurrency:48,stalledUpstreams:8,maxPublicMs:Math.round(Math.max(...measurements)),checks:'public routes responsive during provider body stalls; chat fallback; unsaved lead rejected; 3 slow-upload deadlines',note:'Local production test, not a Hostinger uptime guarantee.'};
  console.log(JSON.stringify(report));
 }finally{clearTimeout(timeout);server.kill();db.closeAllConnections();await new Promise(r=>db.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
