import {searchCatalogue,readState,stateParams} from './catalogue-search.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const controls={dn:'#catalogue-dn',pn:'#catalogue-pn',material:'#catalogue-material',connection:'#catalogue-connection',documents:'#catalogue-documents'};
const search=$('#catalogue-search'),rows=new Map($$('.catalogue-product').map(row=>[row.dataset.product,row]));
let state=readState(location.search),products=[];
const text=(tag,value,className)=>{const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;};
function fillControls(){search.value=state.query;for(const [key,sel]of Object.entries(controls))$(sel).value=state[key];$$('input[name="universe"]').forEach(el=>el.checked=state.categories.includes(el.value));$$('input[name="equipment"]').forEach(el=>el.checked=state.equipment.includes(el.value));$$('[data-brand-filter]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.brandFilter===state.brand));$$('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===state.view));}
function collect(){state.query=search.value;for(const [key,sel]of Object.entries(controls))state[key]=$(sel).value;state.categories=$$('input[name="universe"]:checked').map(el=>el.value);state.equipment=$$('input[name="equipment"]:checked').map(el=>el.value);}
function activeFilters(){const target=$('#catalogue-active-filters');target.replaceChildren();const entries=[];if(state.query.trim())entries.push(['query',`Recherche : ${state.query}`]);if(state.brand)entries.push(['brand',state.brand]);for(const key of ['categories','equipment'])for(const value of state[key]){const name=key==='categories'?'universe':'equipment',input=$$(`input[name="${name}"]`).find(e=>e.value===value);entries.push([key,input?.parentElement.textContent.trim()||value,value]);}for(const [key,sel]of Object.entries(controls))if(state[key])entries.push([key,({dn:'DN ',pn:'PN ',material:'Matière : ',connection:'Raccord : ',documents:'Documentation : '}[key]||'')+$(sel).selectedOptions[0].textContent]);for(const [key,label,value] of entries){const b=text('button',label+' ×','catalogue-active-chip');b.type='button';b.setAttribute('aria-label',`Retirer le filtre : ${label}`);b.addEventListener('click',()=>{if(Array.isArray(state[key]))state[key]=state[key].filter(x=>x!==value);else state[key]='';fillControls();render();});target.append(b);}}
function matches(row,result){const box=row.querySelector('.catalogue-matches');box.replaceChildren();const active=Boolean(state.query.trim()||state.dn||state.pn||state.material||state.connection);if(!active)return;
 if(result.exact)box.append(text('span','Référence exacte','catalogue-exact'));
 for(const variant of result.variants.slice(0,3)){
  const line=text('div','','catalogue-variant-hit'),link=text('a',`Réf. ${variant.reference}`);link.href=`/produits/${result.product.id}/?reference=${encodeURIComponent(variant.reference)}#references`;line.append(link,text('span',variant.description,'catalogue-variant-description'));const b=text('button','Ajouter cette référence');b.type='button';b.setAttribute('aria-label',`Ajouter au devis la référence ${variant.reference}`);b.dataset.variantAdd=`${result.product.id}::${variant.reference}`;b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('bismart:quote-toggle',{detail:{id:b.dataset.variantAdd}})));line.append(b);box.append(line);
 }
 if(result.variants.length>3){const a=text('a',`Voir les ${result.variants.length} références correspondantes`);a.href=`/produits/${result.product.id}/?recherche=${encodeURIComponent([state.query,state.dn?'DN '+state.dn:'',state.pn?'PN '+state.pn:'',state.material,state.connection].filter(Boolean).join(' '))}#references`;box.append(a);}
 if(!result.variants.length&&result.docHits.length)box.append(text('span','Correspondance dans la documentation · Variante à confirmer','catalogue-document-hit-label'));
 for(const hit of result.docHits.slice(0,result.variants.length?1:3)){const a=text('a',`PDF · page ${hit.page}${hit.method==='ocr'?' · texte OCR à vérifier':''}`,'catalogue-document-hit');a.href=`${hit.file}#page=${hit.page}`;a.target='_blank';a.rel='noopener';box.append(a);}
}
function render(writeUrl=true){const results=searchCatalogue(products,state),body=$('.catalogue-table tbody');rows.forEach(row=>row.hidden=true);
 for(const result of results){const row=rows.get(result.product.id);if(!row)continue;row.hidden=false;matches(row,result);for(const [i,key]of [[0,'DN'],[1,'PN']]){const a=[...new Set(result.variants.flatMap(v=>v.attributes?.[key]||[]))].sort((a,b)=>a-b);row.querySelectorAll('.catalogue-rating')[i].textContent=a.length?`${key} ${a.join(' / ')}`:'—';}body.append(row);}
 const variants=results.reduce((n,r)=>n+r.variants.length,0);$('#catalogue-count').textContent=`${results.length} famille${results.length===1?'':'s'} · ${variants} référence${variants===1?'':'s'}`;$('#catalogue-heading').textContent=state.query.trim()?'Résultats de recherche':'Tous les produits';$('#catalogue-empty').hidden=results.length>0;$('.catalogue-table').hidden=results.length===0;$('.catalogue-table').classList.toggle('is-grid',state.view==='grid');activeFilters();syncQuote();if(writeUrl){const url=new URL(location.href);url.search=stateParams(state);history.replaceState(null,'',url);}}
function reset(){const view=state.view;state=readState('');state.view=view;fillControls();render();}
function describeSelection(id){
 const [pid,ref]=id.split('::');
 const prod=products.find(p=>p.id===pid);
 const rowTitle=rows.get(pid)?.querySelector('strong')?.textContent;
 const base=prod?.name||rowTitle||pid;
 return ref?`${base} — Réf. ${ref}`:base;
}
function syncQuote(){let selected=[];try{selected=JSON.parse(localStorage.getItem('bismart-quote-v1')||'[]');if(!Array.isArray(selected))selected=[];}catch{}$('#catalogue-selection-count').textContent=`${selected.length} produit${selected.length===1?'':'s'} sélectionné${selected.length===1?'':'s'}`;$$('.catalogue-add').forEach(b=>{const added=selected.includes(b.dataset.add);b.setAttribute('aria-pressed',String(added));b.textContent=added?'✓ Ajouté':'+ Devis';b.setAttribute('aria-label',`${added?'Retirer du devis :':'Ajouter au devis :'} ${b.closest('tr').querySelector('strong').textContent}`);});$$('[data-variant-add]').forEach(b=>{const added=selected.includes(b.dataset.variantAdd);b.textContent=added?'✓ Référence ajoutée':'Ajouter cette référence';b.setAttribute('aria-pressed',String(added));});
 const list=$('#catalogue-drawer-list'),empty=$('#catalogue-drawer-empty'),clearBtn=$('#catalogue-clear-quote'),waBtn=$('#catalogue-whatsapp-quote');
 if(list){
  list.replaceChildren();
  for(const id of selected){
   const li=document.createElement('li'),label=text('span',describeSelection(id)),rm=text('button','×','catalogue-drawer-remove');
   rm.type='button';rm.setAttribute('aria-label',`Retirer ${label.textContent}`);
   rm.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('bismart:quote-toggle',{detail:{id}})));
   li.append(label,rm);list.append(li);
  }
  if(empty)empty.hidden=selected.length>0;
  if(clearBtn)clearBtn.hidden=selected.length===0;
  const exportBar=$('#catalogue-drawer-export');
  if(exportBar)exportBar.hidden=selected.length===0;
 }
 if(waBtn){
  const textMsg=selected.length
   ?`Bonjour Bismart,\n\nJe souhaite un devis pour ma sélection du catalogue :\n${selected.map(id=>'• '+describeSelection(id)).join('\n')}\n\nMerci de me recontacter.`
   :'Bonjour Bismart, je souhaite un conseil ou un devis à partir du catalogue.';
  waBtn.href='https://wa.me/21692444736?text='+encodeURIComponent(textMsg);
 }
}
const drawer=$('#catalogue-quote-drawer'),toggleBtn=$('#catalogue-quote-toggle');
function setDrawer(open){if(!drawer||!toggleBtn)return;drawer.hidden=!open;toggleBtn.setAttribute('aria-expanded',String(open));const hint=toggleBtn.querySelector('.catalogue-toggle-hint');if(hint)hint.textContent=open?'Masquer ▾':'Voir la sélection ▴';}
toggleBtn?.addEventListener('click',()=>setDrawer(drawer.hidden));
$('#catalogue-close-drawer')?.addEventListener('click',()=>setDrawer(false));
$('#catalogue-clear-quote')?.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('bismart:quote-clear')));
$$('.catalogue-add').forEach(b=>b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('bismart:quote-toggle',{detail:{id:b.dataset.add}}))));
window.addEventListener('bismart:quote-changed',syncQuote);window.addEventListener('storage',syncQuote);syncQuote();
const compact=matchMedia('(max-width:900px)'),panel=$('.filter-panel');function resizeFilters(){panel.open=!compact.matches;}compact.addEventListener('change',resizeFilters);resizeFilters();
const assetVer=document.querySelector('meta[name="asset-version"]')?.content||'';
const verUrl=u=>assetVer?`${u}?v=${encodeURIComponent(assetVer)}`:u;
let docsLoaded=false,docsLoading=false;
async function ensureDocs(){
 if(docsLoaded||docsLoading||!state.query.trim())return;
 docsLoading=true;
 try{
  const r=await fetch(verUrl('/assets/catalogue-docs.json'),{cache:'force-cache'});
  if(!r.ok)throw Error();
  const docsMap=await r.json();
  for(const p of products)for(const d of p.documents||[])if(docsMap[d.file])d.pagesText=docsMap[d.file];
  docsLoaded=true;
  if(state.query.trim())render(false);
 }catch{}finally{docsLoading=false;}
}
try{
 const response=await fetch(verUrl('/assets/catalogue-lite.json'),{cache:'force-cache'});if(!response.ok)throw Error('Index indisponible');const index=await response.json();products=index.products;$('#catalogue-loading').hidden=true;fillControls();render(false);ensureDocs();
 search.addEventListener('input',()=>{collect();render();ensureDocs();});$('#catalogue-search-form').addEventListener('submit',e=>{e.preventDefault();collect();render();ensureDocs();});$$('.catalogue-filters input,.catalogue-filters select').forEach(el=>el.addEventListener('change',()=>{collect();render();}));
 $$('[data-brand-filter]').forEach(b=>b.addEventListener('click',()=>{collect();state.brand=b.dataset.brandFilter;fillControls();render();}));$$('[data-view]').forEach(b=>b.addEventListener('click',()=>{collect();state.view=b.dataset.view;fillControls();render();}));
 $('#catalogue-reset').addEventListener('click',reset);$('#catalogue-empty-reset').addEventListener('click',reset);$$('[data-example]').forEach(b=>b.addEventListener('click',()=>{state.query=b.dataset.example;fillControls();render();ensureDocs();}));window.addEventListener('popstate',()=>{state=readState(location.search);fillControls();render(false);ensureDocs();});
}catch(error){$('#catalogue-loading').textContent='La recherche est momentanément indisponible. Vous pouvez consulter tous les produits et leurs PDF ci-dessous.';$('#catalogue-loading').classList.add('catalogue-load-error');$('#catalogue-search-form').addEventListener('submit',e=>e.preventDefault());}
