import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const routes=JSON.parse(fs.readFileSync('routes.json','utf8'));
const data=JSON.parse(fs.readFileSync('data.json','utf8'));
let references=0;let failures=[];
for(const route of routes){
 const file=path.join('dist',route.url,'index.html');const html=fs.readFileSync(file,'utf8');
 const check=(condition,msg)=>{if(!condition)failures.push(`${route.url}: ${msg}`);};
 check((html.match(/<h1(?:\s|>)/g)||[]).length===1,'Expected one H1');
 check(html.includes('<html lang="fr">'),'Missing French language');
 check(html.includes('name="description"'),'Missing description');
 check(!/<\/[a-z]+\s+[^>]*>/i.test(html),'Malformed closing tag');
 check(!html.includes('theratio_interior'),'Old template email remains');
 check(!/href=["']#["']/.test(html),'Placeholder link');
 check(!html.includes('\ufffd'),'Invalid text encoding');
 for(const img of html.matchAll(/<img\b[^>]*>/g))check(/\balt=/.test(img[0]),'Image without alt attribute');
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^"#]*"/g)){
  let target=decodeURIComponent(match[1]);if(target==='')target='/';
  let absolute=path.join('dist',target);if(!path.extname(target)||target.endsWith('/'))absolute=path.join(absolute,'index.html');
  check(fs.existsSync(absolute),'Missing internal target '+target);references++;
 }
 for(const script of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){try{JSON.parse(script[1]);}catch{check(false,'Invalid structured data');}}
}
assert.equal(data.products.length,36);assert.equal(new Set(data.products.map(p=>p.id)).size,36);
assert.equal(data.products.reduce((n,p)=>n+p.variants.length,0),244);
const contact=fs.readFileSync('dist/contact/index.html','utf8');
assert.ok(contact.includes('<option value="surface">Surface chauffante</option>'));
if(failures.length){console.error(failures.join('\n'));process.exit(1);}
console.log(`PASS: ${routes.length} pages, ${references} internal links/assets, 36 product families, 244 variants, metadata, image alt text, structured data, form options and no placeholder links.`);
