import {normalize,parseQuery} from './catalogue-search.js';
const search=document.querySelector('#variant-search');
if(search){
 const controls=[...document.querySelectorAll('[data-spec]')];
 const rows=[...document.querySelectorAll('[data-reference]')].map(row=>({
   row,attrs:JSON.parse(row.dataset.attributes),text:normalize(row.textContent)
 }));
 const params=new URLSearchParams(location.search);
 search.value=params.get('reference')||params.get('recherche')||'';
 const family=normalize(document.querySelector('.detail-copy h1').textContent+' '+document.querySelector('.detail-copy .product-meta').textContent);
 const status=document.querySelector('#variant-status');
 function filter(){
   const parsed=parseQuery(search.value);
   const words=normalize(search.value).replace(/\b(?:dn|pn)\s*\d+\b/g,' ').split(/\s+/).filter(Boolean);
   let count=0,review=0;
   for(const {row,attrs,text} of rows){
     const matches=(!parsed.dn||attrs.DN?.includes(parsed.dn))&&(!parsed.pn||attrs.PN?.includes(parsed.pn))
       &&controls.every(c=>!c.value||attrs[c.dataset.spec]?.includes(c.value))
       &&words.every(w=>family.includes(w)||text.includes(w)||text.replace(/\s/g,'').includes(w));
     row.hidden=!matches;
     row.classList.toggle('reference-highlight',Boolean(parsed.compact&&normalize(row.dataset.reference).replace(/\s/g,'')===parsed.compact));
     if(matches)row.classList.contains('reference-review')?review++:count++;
   }
   status.textContent=(count?count+' référence'+(count>1?'s':''):'Aucune référence')+(review?' · '+review+' à confirmer':'');
   document.querySelector('.variant-table-scroll').hidden=!count&&!review;
 }
 search.addEventListener('input',filter);
 controls.forEach(c=>c.addEventListener('change',filter));
 document.querySelector('#reset-specs').onclick=()=>{
   search.value='';
   controls.forEach(c=>c.value='');
   filter();
   search.focus();
 };
 filter();
}


const preview = document.querySelector('.product-image-preview');
if (preview) {
 const frame = preview.querySelector('.zoom-frame');
 function magnify(event) {
  if (event.pointerType === 'touch') return;
  const bounds = frame.getBoundingClientRect();
  frame.style.setProperty('--zoom-x', ((event.clientX - bounds.left) / bounds.width * 100) + '%');
  frame.style.setProperty('--zoom-y', ((event.clientY - bounds.top) / bounds.height * 100) + '%');
  preview.classList.add('is-magnified');
 }
 frame.addEventListener('pointermove', magnify);
 frame.addEventListener('pointerenter', magnify);
 for (const event of ['pointerleave','pointercancel','click']) {
  frame.addEventListener(event, () => preview.classList.remove('is-magnified'));
 }

 const dialog = document.querySelector('.lightbox');
 const photo = dialog.querySelector('#lightbox-image');
 const viewport = document.createElement('div');
 viewport.className = 'photo-viewport';
 viewport.tabIndex = 0;
 viewport.setAttribute('role','region');
 viewport.setAttribute('aria-label','Photographie du produit');
 photo.before(viewport);
 viewport.append(photo);
 dialog.classList.add('product-photo-dialog');
 const toggle = document.createElement('button');
 toggle.type = 'button';
 toggle.className = 'photo-zoom-toggle';
 dialog.querySelector('.close-lightbox').before(toggle);
 let scale=1;
 function setZoom(n){
  scale=n;
  viewport.classList.remove('is-enlarged');
  viewport.style.removeProperty('width');
  if(n>1){
   const width=photo.getBoundingClientRect().width;
   if(!width){scale=1;return}
   viewport.style.width=width+'px';
   viewport.style.setProperty('--enlarged-width',width*n+'px');
   viewport.classList.add('is-enlarged');
   viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
   viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2;
  }
  toggle.textContent=n===3?'Réduire':'Zoom ×'+(n+1);
 }
 toggle.onclick=()=>setZoom(scale===3?1:scale+1);
 let drag=null;
 viewport.onpointerdown=e=>{
  if(scale===1||e.pointerType==='touch')return;
  e.preventDefault();
  viewport.setPointerCapture(e.pointerId);
  drag=[e.clientX+viewport.scrollLeft,e.clientY+viewport.scrollTop];
 };
 viewport.onpointermove=e=>{
  if(!drag)return;
  viewport.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
 };
 viewport.onlostpointercapture=()=>{drag=null};
 dialog.addEventListener('close',()=>setZoom(1));
 setZoom(1);
}
const choices=[...document.querySelectorAll('[data-preview]')];
const caption=document.querySelector('.product-image-caption');
if(preview&&choices.length){
 const img=preview.querySelector('img'), original=caption.textContent;
 for(const choice of choices) choice.onclick=()=>{
  choices.forEach(el=>el.setAttribute('aria-pressed',String(el===choice)));
  img.src=preview.dataset.image=choice.dataset.preview;
  img.alt=preview.dataset.title=document.querySelector('.detail-copy h1').textContent+' · '+choice.textContent;
  caption.textContent=original;
  if(choice.dataset.source){
   const source=document.createElement('a');
   source.href=choice.dataset.source;
   source.target='_blank';source.rel='noopener';
   source.textContent='Ouvrir cette page dans la fiche fabricant ↗';
   caption.replaceChildren(source);
  }
 };
}