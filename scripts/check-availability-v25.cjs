/* Production smoke/load check with all server-side external fetches deliberately rejected. */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'orbilect-outage-check-'));
 const guard=path.join(temp,'deny-external.cjs');
 fs.writeFileSync(guard,`const original=globalThis.fetch;globalThis.fetch=(input,init)=>{const url=new URL(typeof input==='string'?input:input.url||input);if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname)){console.error('BLOCKED_EXTERNAL_FETCH');return Promise.reject(new Error('Test: external services unavailable'));}return original(input,init);};`);
 const server=spawn(process.execPath,['--require',guard,require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','0'],{env:{...process.env,NAILA_VISITS_ENABLED:'0',DMCA_BADGE_ID:'12345678-1234-1234-1234-123456789abc'},stdio:['ignore','pipe','pipe']});
 let stderr='';server.stderr.on('data',b=>stderr+=b);
 const timer=setTimeout(()=>{server.kill();console.error('Availability test timed out');process.exitCode=1;},60000);
 try{
 const base=await new Promise((resolve,reject)=>{let output='';server.stdout.on('data',b=>{output+=b;const url=output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];if(url&&output.includes('Ready'))resolve(url);});server.on('error',reject);server.on('exit',code=>reject(Error('Server exited '+code+' '+stderr)));});
 const get=p=>fetch(base+p,{signal:AbortSignal.timeout(8000)});
 const home=await get('/');const html=await home.text();assert.equal(home.status,200);assert.equal(home.headers.get('x-orbilect-availability-fix'),'widgets-removed-v25');
 const {parse}=require('next/dist/compiled/node-html-parser');const footer=parse(html).querySelector('footer');assert.ok(footer);assert.equal(footer.querySelectorAll('iframe').length,0,'No global review iframe');assert.equal(footer.querySelectorAll('script[src]').length,0,'No vendor script in footer');assert.ok(footer.querySelector('a[href="https://www.designrush.com/agency/profile/orbilect-seo#reviews"]'));assert.ok(footer.querySelector('a[href="https://www.designrush.com/agency/profile/orbilect-seo#reviews"] img')?.getAttribute('src')?.startsWith('/'),'Local DesignRush mark remains');
 for(const provider of ['designrush','trustpilot','clutch','truefirms','smartcustomer']){
  const r=await get('/api/review-widgets/'+provider+'?theme=footer');assert.equal(r.status,410);assert.equal(await r.text(),'');assert.equal(r.headers.get('x-orbilect-widget-mode'),'removed-v25');
 }
 assert.equal((await get('/api/review-widgets/not-a-vendor')).status,404);
 assert.match(home.headers.get('content-security-policy'),/frame-src 'none'/);
 const paths=['/','/reviews','/api/health','/review-platforms/designrush.png'];
 const samples=[];
 for(let round=0;round<4;round++)await Promise.all(Array.from({length:16},async(_,i)=>{const url=paths[i%paths.length];const t=performance.now();const r=await get(url);await r.arrayBuffer();assert.equal(r.status,200,url);samples.push(performance.now()-t);}));
 const health=await get('/api/health');assert.equal((await health.json()).availabilityFix,'widgets-removed-v25');
 assert.ok(!stderr.includes('BLOCKED_EXTERNAL_FETCH'),'Public page requests must not fetch external services');
 const source=fs.readFileSync('src/components/footer/index.tsx','utf8');assert.ok(!/<Link\s+(?!prefetch=\{false\})/.test(source),'Footer links must not fan out prefetch requests');
 const urls=[...fs.readFileSync('.next/server/app/sitemap.xml.body','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 for(const url of urls){const filename='.next/server/app/'+(url==='/'?'index':url.slice(1))+'.html';const node=parse(fs.readFileSync(filename,'utf8'));assert.equal(node.querySelectorAll('iframe').length,0,url);assert.ok(node.querySelectorAll('script[src]').every(n=>n.getAttribute('src').startsWith('/')),'No automatic external JavaScript: '+url);}
 samples.sort((a,b)=>a-b);
 const report={patch:'widgets-removed-v25',pages:urls.length,requests:samples.length,concurrency:16,medianMs:Math.round(samples[Math.floor(samples.length/2)]),p95Ms:Math.round(samples[Math.floor(samples.length*.95)]),maxMs:Math.round(samples.at(-1)),externalFetchAttempts:0,note:'Local production smoke test only. Does not establish Hostinger capacity, production uptime, Wi-Fi firewall state or browser rendering performance.'};
 fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/availability-v25.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
 }finally{clearTimeout(timer);server.kill();await new Promise(resolve=>server.exitCode!==null?resolve():server.once('exit',resolve));fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
