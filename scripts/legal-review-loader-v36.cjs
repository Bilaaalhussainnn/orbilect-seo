const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(file){
 file=path.resolve(root,file);
 if(cache.has(file))return cache.get(file);
 if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
 const module={exports:{}};cache.set(file,module.exports);
 const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 vm.runInNewContext(source,{module,exports:module.exports,require:name=>{
  let target;
  if(name.startsWith('@/lib/policies/') || ['@/lib/site-identity','@/lib/payment-policy'].includes(name))target=path.join(root,'src',name.slice(2));
  else if(name.startsWith('.') && file.includes(path.join('lib','policies')))target=path.resolve(path.dirname(file),name);
  else return {};
  if(!path.extname(target))target+='.ts';
  return load(target);
 }},{filename:file});return module.exports;
}
module.exports={root,load};
