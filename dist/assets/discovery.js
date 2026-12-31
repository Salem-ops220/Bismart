import {loadIndex,searchCatalogue, normalize, readState} from './catalogue-search.js';
const $=s=>document.querySelector(s);
const el=(tag,text,cls)=>{
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
};
const picture=p=>{
 const img=el('img');
 img.alt='';
 img.src=p.imageFile.startsWith('/')?p.imageFile:'/assets/'+p.imageFile;
 return img;
};
const url=(p,ref)=>'/produits/'+p.id+'/'+(ref?'?reference='+encodeURIComponent(ref)+'#references':'');
const key='bismart-comparison-v1';
const version=$('meta[name="asset-version"]').content;
let index;
async function products(){
 if(!index)index=loadIndex('/assets/catalogue-lite.json?v='+version).then(data=>data.products).catch(e=>{index=null;throw e});
 return index;
}
const eligible=p=>p.variants.filter(v=>v.status!=='needs-review');
function suggestions(input,choose){
 const list=el('div',null,'smart-options');
 list.hidden=true;
 list.id=input.id+'-options';
 list.setAttribute('role','listbox');
 (choose?input.parentElement:document.body).append(list);
 input.setAttribute('role','combobox');
 input.setAttribute('aria-controls',list.id);
 input.setAttribute('aria-autocomplete','list');
 let active=-1,items=[],timer;
 function close(){
   clearTimeout(timer);
   list.hidden=true;
   input.setAttribute('aria-expanded','false');
   input.removeAttribute('aria-activedescendant');
   active=-1;
 }
 close();
 function position(){
   if(choose||list.hidden)return;
   const box=input.closest('form').getBoundingClientRect();
   const above=innerHeight-box.bottom<220&&box.top>innerHeight-box.bottom;
   Object.assign(list.style,{left:box.left+'px',width:box.width+'px',
     top:above?'auto':box.bottom+4+'px',bottom:above?innerHeight-box.top+4+'px':'auto',
     maxHeight:Math.min(390,(above?box.top:innerHeight-box.bottom)-12)+'px'});
 }
 function select(i){
   const {p,ref,technical}=items[i];
   close();
   if(choose){input.value='';choose(p,ref);}
   else location.assign(technical?url(p)+'?recherche='+encodeURIComponent(technical)+'#references':url(p,ref));
 }
 async function update(){
   const query=input.value.trim();
   if(query.length<2)return;
   const data=await products().catch(()=>null);
   if(!data||document.activeElement!==input||query!==input.value.trim())return;
   const technical=query.match(/\b(?:dn|pn)\s*\d+\b/gi)?.join(' ');
   const state=input.id==='catalogue-search'?readState(location.search):{};
   const hits=searchCatalogue(data,{...state,query});
   items=[];
   for(const hit of hits){
     const p=hit.product;
     if(choose&&selected.some(x=>x.id===p.id))continue;
     const prefix=normalize(query).replace(/\s/g,'');
     const refs=hit.variants.filter(v=>normalize(v.reference).replace(/\s/g,'').startsWith(prefix));
     const dns=[...new Set(hit.variants.flatMap(v=>v.attributes?.DN||[]))].sort((a,b)=>Number(a)-Number(b));
     const dnTag=dns.length>1?`DN ${dns[0]}–${dns[dns.length-1]}`:dns.length===1?`DN ${dns[0]}`:'';
     if(refs.length)for(const v of refs.slice(0,3))items.push({p,ref:v.reference,info:[p.brand,v.description].filter(Boolean).join(' · ')});
     else items.push({p,technical,ref:'',info:[p.brand,dnTag,hit.variants.length?hit.variants.length+' réf.':'Sur consultation'].filter(Boolean).join(' · ')});
     if(items.length>=5)break;
   }
   items=items.slice(0,5);
   list.replaceChildren();
   items.forEach(({p,ref,info},i)=>{
     const option=el('div'),copy=el('span');
     option.id=list.id+'-'+i;
     option.setAttribute('role','option');
     copy.append(el('strong',(ref?ref+' · ':'')+p.name),el('small',info));
     option.append(picture(p),copy);
     option.onmousedown=e=>e.preventDefault();
     option.onclick=()=>select(i);
     list.append(option);
   });
   if(!choose&&input.id==='quick-reference'&&items.length){
     const allLink=el('a',`Voir tous les résultats pour « ${query} » →`,'smart-all-link');
     allLink.href='/catalogue/?recherche='+encodeURIComponent(query);
     allLink.onmousedown=e=>e.preventDefault();
     list.append(allLink);
   }
   if(!items.length)list.append(el('p',choose?'Aucun autre produit trouvé.':'Aucun produit suggéré. Lancez la recherche dans les fiches PDF.'));
   list.hidden=false;
   position();
   input.setAttribute('aria-expanded','true');
 }
 function queue(){close();timer=setTimeout(update,130)}
 input.addEventListener('input',queue);
 input.addEventListener('focus',queue);
 input.addEventListener('focusout',()=>setTimeout(()=>{if(document.activeElement!==input)close()},180));
 input.form?.addEventListener('submit',close);
 input.addEventListener('blur',()=>{if(!input.value)close()});
 input.addEventListener('keydown',e=>{
   if(list.hidden)return;
   if(e.key==='Escape'){e.preventDefault();close();return}
   if(e.key==='Enter'&&active>=0){e.preventDefault();select(active);return}
   if(!items.length||!['ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();
   active=active<0?(e.key==='ArrowDown'?0:items.length-1):(active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
   [...list.children].forEach((n,i)=>n.setAttribute('aria-selected',i===active));
   input.setAttribute('aria-activedescendant',list.children[active].id);
   list.children[active].scrollIntoView({block:'nearest'});
 });
 if(!choose){
   window.addEventListener('resize',position);
   window.addEventListener('scroll',position,{passive:true});
 }
}
let selected=[];
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(data))selected=data.filter(x=>typeof x?.id==='string').slice(0,4);
}catch{}
for(const input of document.querySelectorAll('#quick-reference,#catalogue-search'))suggestions(input);
const buttons=[...document.querySelectorAll('[data-compare]')];
const openers=[...document.querySelectorAll('[data-open-compare]')];
function sync(){
 try{localStorage.setItem(key,JSON.stringify(selected))}catch{}
 for(const b of buttons){
   const added=selected.some(x=>x.id===b.dataset.compare);
   b.textContent=added?'✓ Comparatif':'Comparer';
   b.classList.toggle('picked',added);
 }
 for(const b of openers)b.textContent='Comparatif ('+selected.length+'/4)';
}
sync();
const dialog=el('dialog',null,'compare-dialog');
dialog.setAttribute('aria-labelledby','compare-title');
dialog.innerHTML=`<header><h2 id="compare-title">Comparatif technique</h2><button type="button" aria-label="Fermer le comparatif">×</button></header>
<div class="compare-tools"><div><input type="search" id="compare-find" autocomplete="off" aria-label="Ajouter au comparatif" placeholder="Ajouter un produit ou une référence"></div>
<button type="button" id="clear-comparison">Tout retirer</button></div>
<div class="compare-options"><label><input type="checkbox" id="compare-differences"> Différences uniquement</label><button id="compare-print">Imprimer / PDF</button></div><p role="status"></p><div class="compare-scroll"></div><footer><a href="/catalogue/">Voir le catalogue</a><a href="/contact/#quote-form">Mon devis →</a></footer>`;
document.body.append(dialog);
dialog.querySelector('header button').onclick=()=>dialog.close();
const status=dialog.querySelector('[role=status]');
const find=$('#compare-find');
const differences=$('#compare-differences');
$('#compare-print').onclick=()=>window.print();
let data=[];
function add(p,ref=''){
 if(!selected.some(x=>x.id===p.id)&&selected.length<4)selected.push({id:p.id,ref});
 renderComparison();
}
suggestions(find,add);
$('#clear-comparison').onclick=()=>{selected=[];renderComparison();find.focus()};
function renderComparison(){
 sync();
 const columns=selected.map(x=>{
   const p=data.find(product=>product.id===x.id);
   const variants=eligible(p),v=variants.find(v=>v.reference===x.ref);
   return {p,v,variants,values:v?[v]:variants};
 });
 find.disabled=columns.length>=4;
 differences.disabled=columns.length<2;
 $('#compare-print').disabled=!columns.length;
 $('#clear-comparison').disabled=!columns.length;
 status.textContent=columns.length===4?'Limite de 4 produits. Retirez un produit pour le remplacer.':columns.length<2?'Ajoutez au moins deux produits pour les comparer.':'Choisissez une référence pour préciser ses caractéristiques. Les valeurs d’une gamme peuvent varier selon le modèle.';
 const table=el('table');
 const scroll=$('.compare-scroll');
 scroll.replaceChildren(table);
 if(!columns.length)return;
 function line(label,cell){
   const tr=el('tr'),th=el('th',label);
   th.scope='row';tr.append(th);
   for(const [index,col] of columns.entries()){
     const td=el('td');td.append(cell(col,index)||'—');tr.append(td);
   }
   if(columns.length>1&&!['Produit','Référence','Devis','Fiche'].includes(label)&&new Set([...tr.cells].slice(1).map(c=>c.textContent)).size===1)tr.classList.add('same-value');
   table.append(tr);
 }
 line('Produit',({p,variants},index)=>{
   const box=el('div',null,'comp-name'),a=el('a',p.name),remove=el('button','×');
   a.href=url(p);
   remove.setAttribute('aria-label','Retirer '+p.name);
   remove.onclick=()=>{selected.splice(index,1);renderComparison();find.focus()};
   box.append(remove,picture(p),el('small',p.brand||'Marque à confirmer'),a);
   const unused=variants.filter(v=>!selected.some(x=>x.id===p.id&&x.ref===v.reference));
   if(variants.length>1&&unused.length&&columns.length<4){
     const more=el('button','+ Autre référence','comp-more');
     more.onclick=()=>{
       if(!selected[index].ref&&unused.length>1)selected[index].ref=unused.shift().reference;
       selected.splice(index+1,0,{id:p.id,ref:unused[0].reference});
       renderComparison();
       table.rows[1].cells[index+2].querySelector('select').focus();
     };
     box.append(more);
   }
   return box;
 });
 line('Référence',({p,v,variants},index)=>{
   if(!variants.length)return 'Sur consultation';
   const select=el('select');
   select.setAttribute('aria-label','Référence · '+p.name);
   select.add(new Option('Gamme ('+variants.length+')',''));
   variants.forEach(row=>select.add(new Option(row.reference,row.reference)));
   select.value=v?.reference||'';
   for(const opt of select.options)opt.disabled=selected.some((x,j)=>index!==j&&x.id===p.id&&x.ref===opt.value);
   select.onchange=()=>{
     selected[index].ref=select.value;
     const i=[...scroll.querySelectorAll("select")].indexOf(select);
     renderComparison();

     scroll.querySelectorAll('select')[i].focus();
   };
   return select;
 });
 line('Application',({p})=>({surface:'Surface chauffante',regulation:'Équilibrage hydraulique',chaufferie:'Chaufferie',solaire:'Solaire thermique'})[p.category]);
 const keys=new Set(columns.flatMap(c=>c.values.flatMap(v=>Object.keys(v.attributes||{}))));
 const labels={materials:'Matière',dimensions:'Dimensions',connections:'Raccordement'};
 for(const k of keys)line(labels[k]||k,({values})=>[...new Set(values.flatMap(v=>v.attributes?.[k]||[]))].sort((a,b)=>String(a).localeCompare(String(b),'fr',{numeric:true})).join(' · '));
 line('Description',({p,v})=>v?.description||p.summary||p.description);
 line('Fiche',({p,v})=>{
   const a=el('a',p.datasheet?'PDF fabricant ↗':'Détails du produit');
   a.href=p.datasheet||url(p,v?.reference);
   if(p.datasheet){a.target='_blank';a.rel='noopener'}
   return a;
 });
 line('Devis',({p,v})=>{
   const id=p.id+(v?'::'+v.reference:'');
   const b=el('button',null,'comp-quote');
   function update(){
     let added=false;
     try{added=JSON.parse(localStorage.getItem('bismart-quote-v1')||'[]').includes(id)}catch{}
     b.textContent=added?'Retirer du devis':v?'Ajouter la référence':'Ajouter la famille';
   }
   b.onclick=()=>{window.dispatchEvent(new CustomEvent('bismart:quote-toggle',{detail:{id}}));update()};
   update();
   return b;
 });
}
async function openComparison(id,exactRef){
 find.value='';
 dialog.showModal();
 status.textContent='Chargement…';
 try{
   data=await products();
   selected=selected.filter(x=>data.some(p=>p.id===x.id));
   const p=data.find(p=>p.id===id);
   if(p){
     const ref=exactRef||new URLSearchParams(location.search).get('reference')||'';
     const current=selected.find(x=>x.id===id);
     if(current&&ref&&eligible(p).some(v=>v.reference===ref)&&!selected.some(x=>x.id===id&&x.ref===ref)){
       if(!current.ref)current.ref=ref;
       else if(selected.length<4)selected.push({id,ref});
     }
     add(p,ref);
   }
   else renderComparison();
 }catch{status.textContent='Catalogue indisponible. Fermez puis réessayez.'}
}
buttons.forEach(b=>b.onclick=()=>openComparison(b.dataset.compare,b.dataset.exactRef));
openers.forEach(b=>b.onclick=()=>openComparison());

