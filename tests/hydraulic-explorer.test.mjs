import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {hydraulicCircuits} from '../trade-pages.mjs';
import data from '../data.json' with {type:'json'};

test('both diagrams use current catalogue products and selectable references',()=>{
 const circuits=hydraulicCircuits(data.products);
 const catalogue=new Set(JSON.parse(readFileSync('dist/assets/catalogue.json','utf8')).map(p=>p.id));
 assert.deepEqual(circuits.map(c=>c.parts.length),[5,5]);
 assert.equal(circuits[0].parts[3].id,'cocon-qtz');
 for(const {parts} of circuits)for(const p of parts){
  assert.ok(catalogue.has(p.id),p.id);
  for(const ref of p.refs)assert.ok(catalogue.has(p.id+'::'+ref),ref);
  for(const file of [p.photo,p.pdf||'/assets/selection/'+p.id+'.pdf','/produits/'+p.id+'/index.html']){
   assert.ok(existsSync('dist'+file),file);
  }
 }
});
test('2D viewer is embedded once at each entry point and 3D stays separate',()=>{
 for(const path of ['','schemas-interactifs/','solutions/','solutions/regulation/','solutions/chaufferie/','solutions/surface/']){
  const page=readFileSync('dist/'+path+'index.html','utf8');
  assert.equal(page.split('<bismart-explorer ').length,2,path);
  assert.ok(page.includes('data-system="'+(path.includes('surface')?'surface':'chaufferie')+'"'),path);
  assert.ok(page.includes('src="/assets/hydraulic-explorer.js'),path);
  assert.ok(page.includes('href="/schemas-interactifs/"'),path);
  assert.ok(!page.includes('prototype-regulation'),path);
 }
});
