const fs=require('node:fs'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{parse}=require('next/dist/compiled/node-html-parser');
const origin='https://orbilectseo.com';
const tokens=value=>(value??'').toLowerCase().split(',').map(s=>s.trim());
async function check(base,live=false){
 const get=async(route,headers={})=>{const r=await fetch(new URL(route,base),{headers,redirect:'manual',signal:AbortSignal.timeout(live?25000:10000)});return {r,body:await r.text()};};
 const robot=await get('/robots.txt');assert.equal(robot.r.status,200);assert.match(robot.body,/^Allow: \/$/m);assert.match(robot.body,/Sitemap: https:\/\/orbilectseo.com\/sitemap.xml/);assert.ok(!/^Disallow: \/\s*$/m.test(robot.body));
 const {r:sitemap,body:xml}=await get('/sitemap.xml');assert.equal(sitemap.status,200);assert.match(sitemap.headers.get('content-type'),/xml/);assert.ok(xml.startsWith('<?xml'));assert.match(xml,/<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
 const entries=[...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)];const urls=entries.map(m=>m[1]);assert.equal(new Set(urls).size,urls.length);assert.ok(urls.length>=97);for(const url of urls){const u=new URL(url);assert.equal(u.origin,origin);assert.equal(u.search,'');assert.ok(!/^\/(api|admin|internal|agent-content|agent-markdown)(\/|$)/.test(u.pathname));}
 const release=require('../src/lib/policies/release.json');
 for(const route of ['/','/about','/pricing','/staffing','/privacy-policy','/terms-and-conditions']){const entry=entries.find(m=>m[1]===new URL(route,origin).href);assert.ok(entry);assert.ok(entry[2].includes('<lastmod>'+release.lastUpdated+'</lastmod>'),'Actual publication date: '+route);}
 const pages=live?['/','/contact','/staffing','/privacy-policy','/terms-and-conditions']:urls.map(url=>new URL(url).pathname);
 const graph=new Map();
 for(const route of pages){
  const html=live?(await get(route,{'User-Agent':'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',Accept:'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'})): {body:fs.readFileSync('.next/server/app/'+(route==='/'?'index':route.slice(1))+'.html','utf8')};
  if(live){assert.equal(html.r.status,200,route);assert.match(html.r.headers.get('content-type'),/text\/html/);assert.ok(!tokens(html.r.headers.get('x-robots-tag')).includes('noindex'));assert.equal(html.r.headers.get('x-orbilect-search-fix'),'crawl-signals-v38');}
  const doc=parse(html.body);assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(new URL(doc.querySelector('link[rel="canonical"]').getAttribute('href')).href,new URL(route,origin).href);for(const node of doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]'))assert.ok(!tokens(node.getAttribute('content')).some(t=>['none','noindex'].includes(t)));
  graph.set(route,new Set(doc.querySelectorAll('a[href]').map(a=>{try{const u=new URL(a.getAttribute('href'),origin+route);return u.origin===origin?u.pathname:null;}catch{return null;}}).filter(Boolean)));
 }
 if(!live){const seen=new Set(['/']),queue=['/'];while(queue.length){for(const to of graph.get(queue.shift())??[]){if(graph.has(to)&&!seen.has(to)){seen.add(to);queue.push(to);}}}for(const route of graph.keys())assert.ok(seen.has(route),'Reachable by ordinary HTML links from homepage: '+route);}
 for(const accept of ['text/html','text/markdown','*/*','text/markdown;q=1,text/html;q=0.5']){const {r,body}=await get('/',{Accept:accept});assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/text\/html/);assert.match(body,/<title>Orbilect SEO/);}
 const md=await get('/agent-content?path=%2F');assert.equal(md.r.status,200);assert.match(md.r.headers.get('content-type'),/text\/markdown/);assert.match(md.r.headers.get('x-robots-tag'),/noindex/);assert.match(md.r.headers.get('cache-control'),/no-store/);
 for(const route of ['/no-such-page-v38','/blogs/no-such-article-v38'])assert.equal((await get(route)).r.status,404,'Real 404: '+route);
 const health=await get('/api/health?search-v38='+Date.now());assert.equal(health.r.status,200);assert.equal(JSON.parse(health.body).searchFix,'crawl-signals-v38');assert.equal(JSON.parse(health.body).policyRelease,'staffing-v37');
 const report={release:'crawl-signals-v38',mode:live?'live':'production build',sitemapUrls:urls.length,htmlPages:pages.length,reachableThroughHtmlLinks:!live,canonicalHtmlStable:true,supplementalMarkdownNoindex:true,real404:true,publicationDates:true,checkedAt:new Date().toISOString()};fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/search-v38'+(live?'-live':'')+'.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}
(async()=>{
 const live=process.argv.indexOf('--live');if(live>=0){await check(process.argv[live+1]||origin,true);return;}
 const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','0'],{stdio:['ignore','pipe','pipe']});let timeout;
 try{const base=await new Promise((resolve,reject)=>{let out='';timeout=setTimeout(()=>reject(Error('Server start timeout')),30000);server.stdout.on('data',b=>{out+=b;const url=out.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];if(url&&out.includes('Ready')){clearTimeout(timeout);resolve(url);}});server.once('error',reject);server.once('exit',code=>reject(Error('Server exited '+code)));});await check(base);}finally{clearTimeout(timeout);server.kill();}
})().catch(e=>{console.error(e.message);if(e.cause)console.error('Network cause: '+e.cause.code+' '+e.cause.message);process.exitCode=1;});
