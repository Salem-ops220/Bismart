import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {searchCatalogue,readState,stateParams} from '../dist/assets/catalogue-search.js';
const index=JSON.parse(fs.readFileSync('dist/assets/catalogue-lite.json','utf8'));
const docsMap=JSON.parse(fs.readFileSync('dist/assets/catalogue-docs.json','utf8'));
const products=index.products;
for(const p of products)for(const d of p.documents||[])if(docsMap[d.file])d.pagesText=docsMap[d.file];
test('exact reference resolves the correct family and suppresses the conflicting Cocon source row',()=>{
 const result=searchCatalogue(products,{query:'1060-208'});assert.equal(result[0].product.id,'robinet-dequilibrage-hydrocontrol-vtr');assert.equal(result[0].variants[0].reference,'1060208');assert.equal(result[0].exact,true);assert.ok(!result.some(r=>r.product.id==='cocon-qtz'));
});
test('13-digit manufacturer references and their page provenance are searchable',()=>{
 const result=searchCatalogue(products,{query:'3104162330042'});assert.equal(result[0].product.id,'ballon-e-c-s');assert.equal(result[0].variants[0].model,'200');assert.equal(result[0].variants[0].sources[0].page,1);
});
test('French accents and punctuation do not change matches',()=>{
 assert.deepEqual(searchCatalogue(products,{query:'équilibrage'}).map(r=>r.product.id),searchCatalogue(products,{query:'equilibrage'}).map(r=>r.product.id));
 assert.ok(searchCatalogue(products,{query:'Cocon-QTZ'}).some(r=>r.product.id==='cocon-qtz'));assert.ok(searchCatalogue(products,{query:'10602'}).some(r=>r.product.id==='robinet-dequilibrage-hydrocontrol-vtr'));
});
test('combined technical filters and text apply to a single variant, not to different rows',()=>{
 const fixture=[{id:'fixture',name:'Test',brand:'Test',variants:[{reference:'1111111',description:'DN 15 PN 16 cuivre',attributes:{DN:['15'],PN:['16'],materials:['cuivre']}},{reference:'2222222',description:'DN 25 PN 25 bronze',attributes:{DN:['25'],PN:['25'],materials:['bronze']}}],documents:[]}];
 assert.equal(searchCatalogue(fixture,{dn:'25',pn:'16'}).length,0);assert.equal(searchCatalogue(fixture,{query:'DN 25 PN 16'}).length,0);assert.equal(searchCatalogue(fixture,{dn:'25',material:'cuivre'}).length,0);assert.equal(searchCatalogue(fixture,{query:'DN25 PN25 bronze'})[0].variants[0].reference,'2222222');
});
test('brand, category, equipment and PDF availability combine correctly',()=>{
 const result=searchCatalogue(products,{brand:'Cordivari',categories:['solaire'],equipment:['tank'],documents:'available'});assert.equal(result.length,1);assert.equal(result[0].product.id,'ballon-e-c-s');
});
test('all filter and view selections round-trip through URL, including multiple categories',()=>{
 const state={query:'raccord G ¾',brand:'Oventrop',categories:['surface','solaire'],equipment:['tube','station'],dn:'25',pn:'16',material:'bronze',connection:'filetage mâle',documents:'available',view:'grid'};assert.deepEqual(readState('?'+stateParams(state)),state);
});
test('unrelated source PDFs are never added to product documentation or search',()=>{
 const p=products.find(p=>p.id==='unibox-regulation-de-la-temperature-de-retour');assert.equal(p.documents.length,0);assert.equal(p.datasheet,null);
});
test('documentation search returns physical page links and OCR status',()=>{
 const result=searchCatalogue(products,{query:'POLYWARM'});const tank=result.find(r=>r.product.id==='ballon-e-c-s');assert.ok(tank);assert.ok(tank.docHits.some(hit=>hit.page>=1&&hit.file.endsWith('.pdf')));
});
test('all active references exist in the quote index and ambiguous references do not',()=>{
 const quotes=JSON.parse(fs.readFileSync('dist/assets/catalogue.json','utf8'));for(const p of products)for(const v of p.variants){const included=quotes.some(q=>q.id===p.id+'::'+v.reference);assert.equal(included,v.status!=='needs-review',p.id+' '+v.reference);}
});
test('each extracted attribute retains source provenance; every PDF evidence link resolves',()=>{
 for(const p of products)for(const v of p.variants){for(const key of Object.keys(v.attributes||{}))assert.ok(v.attributeSources[key]);for(const e of v.pdfEvidence){assert.ok(fs.existsSync('dist'+e.file));assert.ok(e.page>0);}}
});

test('Pettinaroli base models, sizes and thread variants resolve independently',()=>{
 const group=searchCatalogue(products,{brand:'Pettinaroli',equipment:['picv']});
 assert.deepEqual(group.map(r=>[r.product.model,r.variants.length]),[['91',12],['92',20],['93',12]]);
 for(const {product} of group){
  assert.equal(searchCatalogue(products,{query:product.model})[0].product.id,product.id);
  for(const v of product.variants){
   const hit=searchCatalogue([product],{query:v.reference})[0];
   assert.equal(hit.exact,true);
   assert.deepEqual(hit.variants.map(row=>row.reference),[v.reference]);
  }
 }
 assert.equal(searchCatalogue(products,{query:'92H 1/2'})[0].variants[0].reference,'92H ½”');
});

test('static valve sizes, flange standards and order codes stay with their model',()=>{
 const group=searchCatalogue(products,{brand:'Pettinaroli',equipment:['static']});
 assert.deepEqual(group.map(r=>[r.product.model,r.variants.length]),[['Terminator G',7],['SB1N',10],['SB1NA',10]]);
 for(const [code,model] of [['3706541300C','SB1N'],['3706541500C','SB1NA']]){
  const hit=searchCatalogue(products,{query:code})[0];
  assert.equal(hit.product.model,model);
  assert.equal(hit.variants[0].attributes.DN[0],'65');
  assert.ok(hit.exact);
 }
 const pn16=searchCatalogue(products,{equipment:['static'],brand:'Pettinaroli',dn:'400',pn:'16'});
 assert.deepEqual(pn16.map(r=>r.product.model),['SB1N']);
});

test('thermal and butterfly listings keep the photographed model, flange and size together',()=>{
 const brand='Pettinaroli';
 const tb=searchCatalogue(products,{brand,equipment:['tbv']});
 assert.deepEqual(tb.map(r=>[r.product.model,r.variants.length]),[['TB20',2],['TB30',2],['TB50',2]]);
 for(const [model,code] of [['TB20','3701591510C'],['TB30','3701591520C'],['TB50','3701591530C'],['BF3SEAL','3706546010C']]){
  const hit=searchCatalogue(products,{query:code})[0];assert.equal(hit.product.model,model);assert.ok(hit.exact);
 }
 const bf=searchCatalogue(products,{brand,equipment:['butterfly']});
 assert.deepEqual(bf.map(r=>[r.product.model,r.variants.length]),[['BF3SE-L',8],['BF3SEAL',8],['BF3SE-G',8]]);
 assert.deepEqual(searchCatalogue(products,{brand,equipment:['butterfly'],dn:'65',connection:'ANSI Class 150'}).map(r=>r.product.model),['BF3SEAL']);
 assert.equal(searchCatalogue(products,{brand,equipment:['butterfly'],dn:'600'})[0].variants[0].referenceStatus,'size-only');
});

test('compact DN and PN queries narrow the named family to matching references',()=>{
 const hits=searchCatalogue(products,{query:'Cocon QTZ DN25 PN25'});
 assert.equal(hits[0].product.id,'cocon-qtz');
 assert.ok(hits[0].variants.length>0);
 for(const v of hits[0].variants){
  assert.ok(v.attributes.DN.includes('25'));
  assert.ok(v.attributes.PN.includes('25'));
 }
});

test('recommended grid starts with regulation and preserves alternate views and sorting',()=>{
 assert.equal(readState('').view,'grid');
 assert.deepEqual(searchCatalogue(products).slice(0,4).map(r=>r.product.id),['cocon-qtz','robinet-dequilibrage-hydrocontrol-vtr','pettinaroli-91','hydromat-dtr']);
 const state=readState('?vue=table&tri=nom&dn=25');
 assert.deepEqual(readState(stateParams(state)),state);
});
test('heating synonyms select the whole floor heating range',()=>{
 const expected=products.filter(p=>p.category==='surface').map(p=>p.id).sort();
 assert.ok(expected.length);
 for(const query of ['plancher chauffant','chauffage au sol'])assert.deepEqual(searchCatalogue(products,{query}).map(r=>r.product.id).sort(),expected);
});
test('spelling corrections preserve DN and PN constraints',()=>{
 const matches=query=>searchCatalogue(products,{query}).map(r=>[r.product.id,r.variants.map(v=>v.reference)]);
 assert.deepEqual(matches('Coccon DN 25 PN 16'),[]);
 const correct=matches('Cocon DN 25 PN 25');
 assert.ok(correct.length);
 assert.deepEqual(matches('Coccon DN 25 PN 25'),correct);
});

const ids=query=>searchCatalogue(products,{query}).map(r=>r.product.id);
const manifolds=['regumat-blocs-de-repartition','hydrofixx-combinaisons-echangeur-hydraulique-bloc-de-repartition'];
test('trade words find the equipment first, not a PDF that only mentions it',()=>{
 for(const query of ['collecteur','collecteurs','Collecteur','colecteur','collecteru','nourrice','bloc de répartition'])
  assert.deepEqual(manifolds.filter(id=>!ids(query).slice(0,3).includes(id)),[],query);
 assert.match(ids('séparateur hydraulique')[0],/hydrofixx/);
 assert.match(ids('moteur')[0],/aktor|moteur/);
 assert.match(ids('chauffe-eau')[0],/ballon/);
});
test('plurals, linking words and typos give the same products',()=>{
 assert.deepEqual(ids('ballons'),ids('ballon'));
 assert.deepEqual(ids('robinets thermostatiques').sort(),ids('robinet thermostatique').sort());
 assert.deepEqual(ids('station de régulation'),ids('station régulation'));
 assert.deepEqual(ids('termostatique'),ids('thermostatique'));
 assert.deepEqual(ids('qzxwvk'),[]);
});
test('every product is found by its own name, listed in the first results',()=>{
 for(const p of products)assert.ok(ids(p.name).slice(0,3).includes(p.id),p.name+' → '+ids(p.name).slice(0,3));
});
