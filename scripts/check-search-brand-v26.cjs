const fs=require('node:fs'),assert=require('node:assert/strict'),{parse}=require('next/dist/compiled/node-html-parser');
const root='.next/server/app/',origin='https://orbilectseo.com';
const urls=[...fs.readFileSync(root+'sitemap.xml.body','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const rows=[];let articles=0,breadcrumbs=0;
for(const url of urls){
 const pathname=new URL(url).pathname;const doc=parse(fs.readFileSync(root+(pathname==='/'?'index':pathname.slice(1))+'.html','utf8'));
 const title=doc.querySelector('title').textContent;
 assert.ok(title.startsWith('Orbilect SEO | '),'Brand-first title: '+url);assert.equal((title.match(/Orbilect SEO/g)||[]).length,1,'Exactly one brand: '+url);
 if(pathname==='/')assert.equal(title,'Orbilect SEO | SEO & Digital Marketing Services');
 const description=doc.querySelector('meta[name="description"]').getAttribute('content');assert.ok(description.length>50,'Useful description: '+url);
 assert.equal(doc.querySelectorAll('h1').length,1,'One H1: '+url);
 assert.equal(new URL(doc.querySelector('link[rel="canonical"]').getAttribute('href')).href,url);
 const nodes=doc.querySelectorAll('script[type="application/ld+json"]').flatMap(n=>{const data=JSON.parse(n.innerHTML);return data['@graph']??[data];});
 const page=nodes.find(n=>['WebPage','AboutPage','ContactPage','CollectionPage'].includes(n['@type'])&&n.url===url);assert.ok(page);assert.equal(page.name,title);assert.equal(page.description,description);
 assert.ok(nodes.some(n=>n['@type']==='Organization'&&n.name==='Orbilect SEO'));assert.ok(nodes.some(n=>n['@type']==='WebSite'&&n.name==='Orbilect SEO'));
 if(pathname!=='/'){const crumb=nodes.find(n=>n['@type']==='BreadcrumbList');assert.ok(crumb,'Breadcrumbs: '+url);assert.ok(crumb.itemListElement.length>=2);breadcrumbs++;}
 const article=nodes.find(n=>n['@type']==='BlogPosting');if(article){articles++;assert.equal(article.mainEntityOfPage['@id'],page['@id']);assert.ok(article.headline&&article.author?.name&&article.image?.length&&article.datePublished&&article.dateModified,'Article fields: '+url);assert.ok(!article.headline.startsWith('Orbilect SEO |'),'Article headline stays content-specific');}
 assert.ok(!nodes.some(n=>n.aggregateRating),'No self-serving rating markup');
 for(const [prefix,attr] of [['og','property'],['twitter','name']]){assert.equal(doc.querySelector(`meta[${attr}="${prefix}:title"]`).getAttribute('content'),title);assert.equal(doc.querySelector(`meta[${attr}="${prefix}:description"]`).getAttribute('content'),description);}
 rows.push({url,title,description});
}
assert.equal(new Set(rows.map(r=>r.title)).size,rows.length);assert.equal(new Set(rows.map(r=>r.description)).size,rows.length);
fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/search-brand-v26.json',JSON.stringify({pages:rows.length,articles,breadcrumbs,rows},null,2)+'\n');
console.log(JSON.stringify({pages:rows.length,articles,breadcrumbs,brandFirstTitles:true,uniqueDescriptions:true,matchingSchemaAndSocial:true}));
