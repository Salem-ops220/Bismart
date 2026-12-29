export const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const compact = value => normalize(value).replace(/\s/g,'');
export const parseQuery = value => {
 const normalized=normalize(value), compactValue=compact(value);
 return {words:normalized.split(/\s+/).filter(Boolean), compact:compactValue, reference:/^\d{7}$|^\d{13}$/.test(compactValue)?compactValue:null, dn:normalized.match(/\bdn\s*(\d+)\b/)?.[1],pn:normalized.match(/\bpn\s*(\d+)\b/)?.[1]};
};
// Trade words that visitors use for the same equipment. A word matches if any word of its group is found.
const synonyms=[
 ['collecteur','distributeur','nourrice','repartition'],
 ['separateur','decouplage','hydrofixx'],
 ['vanne','robinet','valve'],
 ['moteur','servomoteur','actionneur'],
 ['ballon','cumulus','reservoir'],
 ['tube','tuyau'],
 ['circulateur','pompe']
];
const phrases=[[/\bblocs? de repartition\b/g,'collecteur'],[/\bchauffe eau\b/g,'ballon'],[/\bbouteilles? de decouplage\b/g,'separateur'],[/\bpanneaux? solaires?\b/g,'capteur']];
const stopwords=new Set(['a','au','aux','avec','d','de','des','du','en','et','l','la','le','les','pour','un','une']);
const singular=word=>word.length>3&&/^[a-z]+s$/.test(word)?word.slice(0,-1):word;
function queryTerms(value){
 const text=phrases.reduce((t,[pattern,word])=>t.replace(pattern,word),normalize(value));
 const all=text.split(' ').filter(Boolean),useful=all.filter(w=>!stopwords.has(w));
 return (useful.length?useful:all).map(word=>{const w=singular(word);return synonyms.find(group=>group.includes(w))||[w]});
}
const prepare=text=>{const n=normalize(text);return [n,n.replace(/\s/g,'')]};
const contains=([n,c],terms)=>terms.every(group=>group.some(word=>n.includes(word)||c.includes(word)));
function hasWords(text,terms){return !terms.length||contains(prepare(text),terms)}
const vocabularies=new WeakMap();
function vocabulary(products){
 let entry=vocabularies.get(products);
 if(!entry){
  const text=normalize(products.map(p=>[p.name,p.brand,p.series,p.model,p.description,p.summary,p.equipment,...p.variants.flatMap(v=>[v.description,...Object.values(v.attributes||{}).flat()])].join(' ')).join(' '));
  entry={text,words:[...new Set([...text.split(' '),...synonyms.flat()])].filter(w=>/^[a-z]{4,}$/.test(w))};
  vocabularies.set(products,entry);
 }
 return entry;
}
// Edit distance where swapping two neighbouring letters counts as one mistake.
function distance(a,b){
 const rows=[Array.from({length:b.length+1},(_,i)=>i)];
 for(let i=1;i<=a.length;i++){
  rows[i]=[i];
  for(let j=1;j<=b.length;j++){
   rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])rows[i][j]=Math.min(rows[i][j],rows[i-2][j-2]+1);
  }
 }
 return rows[a.length][b.length];
}
// Replace a misspelled word, one that appears nowhere in the catalogue or its PDFs, with the closest catalogue word.
function fixTypos(products,terms){
 return terms.map(group=>{
  const [word]=group;
  if(group.length>1||!/^[a-z]{4,}$/.test(word))return group;
  const {text,words}=vocabulary(products);
  if(text.includes(word)||products.some(p=>p.documents?.some(d=>d.pagesText?.some(page=>matchesPage(page,[group])))))return group;
  const limit=word.length>=8?2:1;
  let best=null,score=limit+1;
  for(const candidate of words){
   if(candidate[0]!==word[0]||Math.abs(candidate.length-word.length)>limit)continue;
   const d=distance(word,candidate);
   if(d<score){best=singular(candidate);score=d}
  }
  return best?synonyms.find(g=>g.includes(best))||[best]:group;
 });
}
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
 const meaningful=fixTypos(products,queryTerms(terms.replace(/\b(?:dn|pn)\s*\d+\b/g,' ')));
 const words=fixTypos(products,queryTerms(terms));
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
   return hasWords([base,product.summary,v.reference,v.description,...Object.values(a).flat()].join(' '),meaningful);
  });
  let docHits=[];
  if(q.words.length&&!dn&&!pn&&!state.material&&!state.connection){
   for(const doc of product.documents||[]){
    for(const page of doc.pagesText||[]){
     if(docHits.length>=5)break;
     if(q.reference ? new RegExp(`(^|[^0-9])${q.reference}([^0-9]|$)`).test(page.text):matchesPage(page,words)){
      const n=normalize(page.text),pos=Math.max(0,...words[0].map(w=>n.indexOf(w)));docHits.push({file:doc.file,page:page.page,method:page.method,snippet:page.text.replace(/\s+/g,' ').slice(Math.max(0,pos-70),Math.max(0,pos-70)+240)});
     }
    }
   }
  }
  const technical=dn||pn||state.material||state.connection;
  const familyMatch=!technical&&!q.reference&&hasWords(base+' '+product.summary,words);
  if(!variants.length&&!docHits.length&&!familyMatch)continue;
  const exactVariants=q.compact?variants.filter(v=>compact(v.reference)===q.compact):[];
  const exact=exactVariants.length>0;
  if(exact)variants=exactVariants;
  const modelMatch=q.compact&&[product.name,product.model].some(name=>compact(name)===q.compact);
  const nameMatch=q.compact&&compact(product.name).includes(q.compact);
  // Where the words are found decides the order: product name, then its description, then references, then PDF text.
  const inName=!q.reference&&words.length&&hasWords([product.name,product.brand,product.model].join(' '),words);
  const inSheet=!q.reference&&words.length&&hasWords(base+' '+product.summary,words);
  results.push({product,variants,docHits:docHits.slice(0,5),exact,score:exact?1000:modelMatch?900:nameMatch?800:variants.some(v=>q.words.length&&normalize(v.reference).startsWith(q.words[0]))?700:inName?600:inSheet?500:variants.length?400:familyMatch?200:100});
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
function matchesPage(page,terms){
 if(!pageTerms.has(page)){
  const normalized=normalize(page.text);
  pageTerms.set(page,[normalized,normalized.replace(/\s/g,'')]);
 }
 return contains(pageTerms.get(page),terms);
}
export function needsDocuments(state){
 const query=normalize(corrected(state.query));
 const app=applications.find(([,pattern])=>pattern.test(query));
 const q=parseQuery(app?query.replace(app[1],''):query);
 return Boolean(q.words.length&&!q.dn&&!q.pn&&!state.dn&&!state.pn&&!state.material&&!state.connection);
}
