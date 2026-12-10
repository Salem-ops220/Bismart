export const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const compact = value => normalize(value).replace(/\s/g,'');
export const parseQuery = value => {
 const normalized=normalize(value), compactValue=compact(value);
 return {words:normalized.split(/\s+/).filter(Boolean), compact:compactValue, reference:/^\d{7}$|^\d{13}$/.test(compactValue)?compactValue:null, dn:normalized.match(/\bdn\s*(\d+)\b/)?.[1],pn:normalized.match(/\bpn\s*(\d+)\b/)?.[1]};
};
function hasWords(text,words){const n=normalize(text),c=compact(text);return words.every(word=>n.includes(word)||c.includes(compact(word)));}
export function searchCatalogue(products,state={}) {
 const q=parseQuery(state.query||''), dn=state.dn||q.dn,pn=state.pn||q.pn;
 const meaningful=q.words.filter((word,i,arr)=>!(['dn','pn'].includes(word)||((arr[i-1]==='dn'||arr[i-1]==='pn')&&/^\d+$/.test(word))));
 const results=[];
 for(const product of products){
  if(state.brand && product.brand!==state.brand)continue;
  if(state.categories?.length&&!state.categories.includes(product.category))continue;
  if(state.equipment?.length&&!state.equipment.includes(product.equipment))continue;
  if(state.documents==='available'&&!product.datasheet)continue;
  const base=[product.name,product.brand,product.series,product.description].join(' ');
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
     if(q.reference ? new RegExp(`(^|[^0-9])${q.reference}([^0-9]|$)`).test(page.text):hasWords(page.text,q.words)){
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
  const modelMatch=product.model && compact(product.model)===q.compact;
  results.push({product,variants,docHits:docHits.slice(0,5),exact,score:exact?1000:modelMatch?900:variants.some(v=>q.words.length&&normalize(v.reference).startsWith(q.words[0]))?700:variants.length?400:familyMatch?200:100});
 }
 return results.sort((a,b)=>b.score-a.score||(q.words.length?a.product.name.localeCompare(b.product.name,'fr'):0));
}
export function readState(search){const p=new URLSearchParams(search);return {query:p.get('recherche')||'',brand:p.get('marque')||'',categories:p.getAll('categorie'),equipment:p.getAll('equipement'),dn:p.get('dn')||'',pn:p.get('pn')||'',material:p.get('matiere')||'',connection:p.get('raccord')||'',documents:p.get('documents')||'',view:p.get('vue')==='grid'?'grid':'table'};}
export function stateParams(s){const p=new URLSearchParams();for(const [key,v]of Object.entries({recherche:s.query,marque:s.brand,dn:s.dn,pn:s.pn,matiere:s.material,raccord:s.connection,documents:s.documents}))if(v)p.set(key,v);for(const v of s.categories||[])p.append('categorie',v);for(const v of s.equipment||[])p.append('equipement',v);if(s.view==='grid')p.set('vue','grid');return p.toString();}
