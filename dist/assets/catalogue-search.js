export const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const compact = value => normalize(value).replace(/\s/g,'');
export const parseQuery = value => {
 const normalized=normalize(value), compactValue=compact(value);
 return {words:normalized.split(/\s+/).filter(Boolean), compact:compactValue, reference:/^\d{7}$|^\d{13}$/.test(compactValue)?compactValue:null, dn:normalized.match(/\bdn\s*(\d+)\b/)?.[1],pn:normalized.match(/\bpn\s*(\d+)\b/)?.[1]};
};
function hasWords(text,words){if(!words.length)return true;const n=normalize(text),c=n.replace(/\s/g,"");return words.every(word=>n.includes(word)||c.includes(compact(word)));}
const spotlight=['cocon-qtz','robinet-dequilibrage-hydrocontrol-vtr','pettinaroli-91','hydromat-dtr','regumat-s-130-stations-pour-circuits-de-chauffage-direct'];
const order=['regulation','chaufferie','surface','solaire'];
function rank(p){
 const i=spotlight.indexOf(p.id);
 return i<0?10+order.indexOf(p.category):i;
}
export function corrected(value){
 return String(value||'').replace(/\b(coccon|cocoon|coconne|oventop|oventropp|regummat|pettinarolli|hydrocontrole)\b/gi,
  name=>({coccon:'Cocon',cocoon:'Cocon',coconne:'Cocon',oventop:'Oventrop',oventropp:'Oventrop',regummat:'Regumat',pettinarolli:'Pettinaroli',hydrocontrole:'Hydrocontrol'})[name.toLowerCase()]);
}
const applications=[
 ['surface',/\b(?:planchers? chauffants?|chauffage (?:par le|au) sol|sol chauffant|surface chauffante)\b/],
 ['regulation',/\b(?:regulation hydraulique|equilibrage hydraulique)\b/],
 ['chaufferie',/\b(?:local (?:de )?)?chaufferie\b/],
 ['solaire',/\bsolaire thermique\b/]
];
export function sortResults(results,sort){
 const byName=(a,b)=>a.name.localeCompare(b.name,'fr',{numeric:true});
 return results.sort(({product:a,score:x},{product:b,score:y})=>{
  if(x!==y)return y-x;
  if(sort==='nom')return byName(a,b);
  if(sort==='marque')return (a.brand||'').localeCompare(b.brand||'','fr')||byName(a,b);
  if(sort==='application')return order.indexOf(a.category)-order.indexOf(b.category)||byName(a,b);
  return rank(a)-rank(b);
 });
}
export function searchCatalogue(products,state={}) {
 const query=normalize(corrected(state.query));
 const application=applications.find(([,pattern])=>pattern.test(query));
 const terms=application?query.replace(application[1],'').trim():query;
 const q=parseQuery(terms), dn=state.dn||q.dn,pn=state.pn||q.pn;
 const meaningful=terms.replace(/\b(?:dn|pn)\s*\d+\b/g,' ').split(/\s+/).filter(Boolean);
 const results=[];
 for(const product of products){
  if(application&&product.category!==application[0])continue;
  if(state.brand && product.brand!==state.brand)continue;
  if(state.categories?.length&&!state.categories.includes(product.category))continue;
  if(state.equipment?.length&&!state.equipment.includes(product.equipment))continue;
  if(state.documents==='available'&&!product.datasheet)continue;
  const base=[product.name,product.brand,product.series,product.model,product.description,product.equipment].join(' ');
  const eligible=product.variants.filter(v=>v.status!=='needs-review');
  let variants=eligible.filter(v=>{
   const a=v.attributes||{};
   if(dn&&!a.DN?.includes(dn))return false;
   if(pn&&!a.PN?.includes(pn))return false;
   if(state.material&&!a.materials?.some(s=>normalize(s)===normalize(state.material)))return false;
   if(state.connection&&!a.connections?.some(s=>normalize(s)===normalize(state.connection)))return false;
   if(q.reference)return compact(v.reference).includes(q.reference);
   return hasWords([base,v.reference,v.description,...Object.values(a).flat()].join(' '),meaningful);
  });
  let docHits=[];
  if(q.words.length&&!dn&&!pn&&!state.material&&!state.connection){
   for(const doc of product.documents||[]){
    for(const page of doc.pagesText||[]){
     if(docHits.length>=5)break;
     if(q.reference ? new RegExp(`(^|[^0-9])${q.reference}([^0-9]|$)`).test(page.text):matchesPage(page,q.words)){
      const n=normalize(page.text),pos=n.indexOf(q.words[0]);docHits.push({file:doc.file,page:page.page,method:page.method,snippet:page.text.replace(/\s+/g,' ').slice(Math.max(0,pos-70),Math.max(0,pos-70)+240)});
     }
    }
   }
  }
  const technical=dn||pn||state.material||state.connection;
  const familyMatch=!technical&&!q.reference&&hasWords(base,q.words);
  if(!variants.length&&!docHits.length&&!familyMatch)continue;
  const exactVariants=q.compact?variants.filter(v=>compact(v.reference)===q.compact):[];
  const exact=exactVariants.length>0;
  if(exact)variants=exactVariants;
  const modelMatch=q.compact&&[product.name,product.model].some(name=>compact(name)===q.compact);
  const nameMatch=q.compact&&compact(product.name).includes(q.compact);
  results.push({product,variants,docHits:docHits.slice(0,5),exact,score:exact?1000:modelMatch?900:nameMatch?800:variants.some(v=>q.words.length&&normalize(v.reference).startsWith(q.words[0]))?700:variants.length?400:familyMatch?200:100});
 }
 return sortResults(results,state.sort);
}
export function readState(search){const p=new URLSearchParams(search);return {query:p.get('recherche')||'',brand:p.get('marque')||'',categories:p.getAll('categorie'),equipment:p.getAll('equipement'),dn:p.get('dn')||'',pn:p.get('pn')||'',material:p.get('matiere')||'',connection:p.get('raccord')||'',documents:p.get('documents')||'',view:p.get('vue')==='table'?'table':'grid',...(p.get('tri')?{sort:p.get('tri')}:{})};}
export function stateParams(s){const p=new URLSearchParams();for(const [key,v]of Object.entries({recherche:s.query,marque:s.brand,dn:s.dn,pn:s.pn,matiere:s.material,raccord:s.connection,documents:s.documents}))if(v)p.set(key,v);for(const v of s.categories||[])p.append('categorie',v);for(const v of s.equipment||[])p.append('equipement',v);if(s.view==='table')p.set('vue','table');if(s.sort)p.set('tri',s.sort);return p.toString();}

const requests=new Map();
export function loadIndex(url){
 if(!requests.has(url))requests.set(url,readIndex(url).catch(err=>{requests.delete(url);throw err}));
 return requests.get(url);
}
async function readIndex(url){
 if('DecompressionStream' in globalThis){
  try{
   const compressed=await fetch(url.replace('.json','.json.bin'),{cache:'force-cache'});
   if(compressed.ok)return await new Response(compressed.body.pipeThrough(new DecompressionStream('gzip'))).json();
  }catch{/* Older deployments may have only the plain index. */}
 }
 const response=await fetch(url,{cache:'force-cache'});
 if(!response.ok)throw Error('Index indisponible');
 return response.json();
}
const pageTerms=new WeakMap();
function matchesPage(page,words){
 if(!pageTerms.has(page)){
  const normalized=normalize(page.text);
  pageTerms.set(page,[normalized,normalized.replace(/\s/g,'')]);
 }
 const [n,c]=pageTerms.get(page);
 return words.every(word=>n.includes(word)||c.includes(word));
}
export function needsDocuments(state){
 const query=normalize(corrected(state.query));
 const app=applications.find(([,pattern])=>pattern.test(query));
 const q=parseQuery(app?query.replace(app[1],''):query);
 return Boolean(q.words.length&&!q.dn&&!q.pn&&!state.dn&&!state.pn&&!state.material&&!state.connection);
}
