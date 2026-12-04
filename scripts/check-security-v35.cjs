const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const root = path.resolve(__dirname,'..');
const lock = JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'));
const expected = { 'cross-spawn': '7.1.0', flatted: '3.5.0' };
const found = [];
for (const [location, entry] of Object.entries(lock.packages)) {
  const name = location.split('/').pop();
  if (!['cross-spawn','flatted','minimatch'].includes(name)) continue;
  const installed = JSON.parse(fs.readFileSync(path.join(root,location,'package.json'),'utf8'));
  assert.equal(installed.version,entry.version,location+' does not match lockfile; run npm ci');
  if (name in expected) assert.equal(entry.version,expected[name],location);
  else {
    const [major,minor,patch] = entry.version.split('.').map(Number);
    if (major >= 7) assert.ok(major>11 || major===11 && (minor>0 || patch>=8),'Affected minimatch remains: '+location);
    else assert.equal(entry.version,'3.1.5','Keep the known legacy consumer API');
  }
  found.push({name,version:entry.version});
}
for (const name of ['cross-spawn','flatted','minimatch']) assert.ok(found.some(p=>p.name===name),'Missing '+name);
const spawn = require('cross-spawn');
const args = ['with space','with"quote','back\\slash'];
const child = spawn.sync(process.execPath,['-e','process.stdout.write(JSON.stringify(process.argv.slice(1)))',...args],{encoding:'utf8'});
assert.equal(child.status,0);assert.deepEqual(JSON.parse(child.stdout),args);
const flatted = require('flatted');
const cyclic = {name:'safe'};cyclic.self=cyclic;
const restored=flatted.parse(flatted.stringify(cyclic));
assert.equal(restored.self,restored);assert.equal(restored.name,'safe');
const estree = createRequire(require.resolve('@typescript-eslint/typescript-estree'));
const modern = estree('minimatch');
assert.equal(estree('minimatch/package.json').version,'11.0.8');
for(const value of ['!secret.txt','#notes.md','x{a,b}']) {
  const pattern=modern.escape(value,{magicalBraces:true});
  assert.equal(modern.minimatch(value,pattern),true,value+' literal must match');
  assert.equal(modern.minimatch('passwd',pattern),false,value+' must not widen access');
}
(async()=>{
  const {ESLint}=require('eslint');
  assert.ok(await new ESLint().calculateConfigForFile(path.join(root,'src/app/page.tsx')));
  console.log(JSON.stringify({release:'dependency-pins-v35',packages:found,checks:'lockfile/install parity, safe spawn arguments, cyclic JSON, minimatch escape regressions and ESLint consumer compatibility'}));
})().catch(error=>{console.error(error);process.exitCode=1;});
