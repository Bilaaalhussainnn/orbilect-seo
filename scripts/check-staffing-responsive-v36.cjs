const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const app=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','0'],{env:{...process.env,NAILA_SESSION_SECRET:'test-only-not-production'},stdio:['ignore','pipe','pipe']});
 let errors='';app.stderr.on('data',chunk=>errors+=chunk);
 const timeout=setTimeout(()=>app.kill(),120000);let browser;
 try{
  const base=await new Promise((resolve,reject)=>{let output='';app.stdout.on('data',chunk=>{output+=chunk;const url=output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];if(url&&output.includes('Ready'))resolve(url);});app.on('exit',code=>reject(Error('Server exited '+code+' '+errors)));app.on('error',reject);});
  const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || [chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(file=>fs.existsSync(file));
  browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const context=await browser.newContext({reducedMotion:'reduce'});
  const page=await context.newPage();const consoleErrors=[];page.on('pageerror',e=>consoleErrors.push(e.message));
  const sizes=[320,768,1440],routes=['/privacy-policy','/terms-and-conditions','/staffing'];const links=new Set();
  for(const width of sizes){
   await page.setViewportSize({width,height:900});
   for(const route of routes){
    const response=await page.goto(base+route,{waitUntil:'networkidle',timeout:30000});assert.equal(response.status(),200,route);
    const info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,h1:document.querySelectorAll('main h1').length,width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
    assert.equal(info.h1,1,route);assert.equal(info.overflow,false,route+' '+JSON.stringify(info));
    const found=await page.locator('main a[href]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')).filter(h=>h.startsWith('/privacy-policy#')||h.startsWith('/terms-and-conditions#')));found.forEach(link=>links.add(link));
    if(width===320){fs.mkdirSync('reports/staffing-v36',{recursive:true});await page.screenshot({path:'reports/staffing-v36/'+route.slice(1)+'-mobile.png',fullPage:false});}
   }
  }
  const targetPage=await context.newPage();for(const link of links){const response=await targetPage.goto(base+link,{waitUntil:'domcontentloaded'});if(response)assert.equal(response.status(),200,link);const hash=new URL(base+link).hash.slice(1);assert.equal(await targetPage.locator('[id="'+hash+'"]').count(),1,link);}
  await targetPage.close();
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/staffing',{waitUntil:'networkidle'});
  const form=page.locator('#request-proposal form');
  assert.equal(await form.locator('select[name="service"]').inputValue(),'Dedicated Offshore Staffing');
  assert.equal(await form.locator('input[name="staffingAcknowledged"]').count(),1);
  assert.equal(await form.locator('input[name="staffingAcknowledged"]').isChecked(),false,'Never pre-check acknowledgement');
  let payload;
  await page.route('**/api/inquiries',route=>{payload=route.request().postDataJSON();return route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({accepted:true,id:payload.id,code:'TEST-ONLY'})});});
  await form.locator('[name="name"]').fill('Test Client');await form.locator('[name="email"]').fill('test@example.com');await form.locator('[name="phone"]').fill('+15551234567');await form.locator('[name="website"]').fill('example.com');await form.locator('[name="message"]').fill('A scoped staffing enquiry.');
  await form.locator('button[type="submit"]').click();assert.equal(payload,undefined,'Native validation prevents unchecked acknowledgement');
  await form.locator('[name="staffingAcknowledged"]').check();await form.locator('button[type="submit"]').click();await page.getByText("Thanks for reaching out to us, we'll be in touch with you in the next 24 hours.",{exact:true}).waitFor();
  assert.equal(payload.policyAcknowledgement.acknowledged,true);assert.equal(payload.source,'staffing-proposal');assert.equal(payload.policyAcknowledgement.termsVersion,require('../src/lib/policies/release.json').termsVersion);
  await page.unroute('**/api/inquiries');
  await page.goto(base+'/contact?service=Dedicated%20Offshore%20Staffing&request=Role%20enquiry#request-proposal',{waitUntil:'networkidle'});
  assert.equal(await page.locator('#request-proposal [name="staffingAcknowledged"]').count(),1,'Staffing CTA prefill displays the scoped notice');
  await page.locator('#request-proposal [name="service"]').selectOption('Website Redesign');assert.equal(await page.locator('#request-proposal [name="staffingAcknowledged"]').count(),0,'Other services do not receive staffing contract acknowledgement');
  assert.deepEqual(consoleErrors,[],'No uncaught browser errors');
  const result={routes,widths:sizes,policyAnchors:links.size,checks:'responsive overflow, one H1, all policy link targets, unchecked acknowledgement, native validation, payload versions and contact prefill; form submissions mocked, no actual client data sent'};
  fs.writeFileSync('reports/staffing-v36/responsive.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
 }finally{clearTimeout(timeout);if(browser)await browser.close();app.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
