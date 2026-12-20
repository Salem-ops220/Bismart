import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import data from '../data.json' with {type:'json'};

test('each built family links its selection sheet and its own reviewed images',()=>{
 for(const p of data.products){
  const html=readFileSync('dist/produits/'+p.id+'/index.html','utf8');
  const sheet='/assets/selection/'+p.id+'.pdf';
  assert.ok(html.includes('href="'+sheet+'" download'),p.id);
  assert.equal(readFileSync('dist'+sheet).subarray(0,5).toString(),'%PDF-');
  for(const [,src] of html.matchAll(/data-preview="([^"]+)"/g))assert.ok(existsSync('dist'+src),src);
  for(const [,file] of html.matchAll(/data-source="([^"]+)#page=/g)){
   assert.ok(p.documents.some(d=>d.status==='family-matched'&&d.file===file),p.id);
  }
 }
});
test('review-only references cannot be added directly to a quote',()=>{
 for(const p of data.products){
  const html=readFileSync('dist/produits/'+p.id+'/index.html','utf8');
  assert.ok(html.includes('class="product-basket"'));
  for(const [,row] of html.matchAll(/<tr data-reference=([\s\S]*?)<\/tr>/g)){
   assert.equal(row.includes('class="reference-review"'),!row.includes('data-add='),p.id);
  }
 }
});
