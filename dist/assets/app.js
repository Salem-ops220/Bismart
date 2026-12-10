(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const key='bismart-quote-v1',qtyKey='bismart-quote-qty-v1';let selected=[];let quantities={};let catalogue=[];let toastTimer;
try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))selected=[...new Set(parsed.filter(v=>typeof v==='string'))].slice(0,100);}catch{}
try{const q=JSON.parse(localStorage.getItem(qtyKey)||'{}');if(q&&typeof q==='object')quantities=q;}catch{}
const qtyOf=id=>Math.max(1,Math.min(999,Number(quantities[id])||1));
const saveQty=()=>{try{localStorage.setItem(qtyKey,JSON.stringify(quantities));}catch{}};
const notify=text=>{const el=$('.toast');if(!el)return;el.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',4200);};
function updateCounts(){
 for(const button of $$('.variant-quote')){
  const added=selected.includes(button.dataset.add);
  button.textContent=added?'✓ Ajouté au devis':'Ajouter au devis';
  button.disabled=added;
 }
 for(const button of $$('.pc-quote-btn')){
  const added=selected.includes(button.dataset.add);
  button.classList.toggle('is-added',added);
  button.setAttribute('aria-pressed',String(added));
  const label=button.querySelector('span');
  if(label)label.textContent=added?'Ajouté':'Devis';
 }
 $$('.quote-count').forEach(el=>{el.textContent=selected.length;el.classList.toggle('has-items',selected.length>0);el.setAttribute('aria-label',`${selected.length} produit${selected.length>1?'s':''} sélectionné${selected.length>1?'s':''}`);});}
function save(){try{localStorage.setItem(key,JSON.stringify(selected));}catch{notify('Le stockage est indisponible. Votre sélection reste disponible sur cette page.');}updateCounts();renderSelection();window.dispatchEvent(new CustomEvent('bismart:quote-changed'));}
function add(id){if(!selected.includes(id)){selected.push(id);save();notify('Produit ajouté à votre demande de devis.');}else notify('Ce produit est déjà dans votre demande.');}
$$('[data-add]').filter(b=>!b.classList.contains('catalogue-add')).forEach(b=>b.addEventListener('click',()=>{if(b.classList.contains('pc-quote-btn')&&selected.includes(b.dataset.add)){selected=selected.filter(id=>id!==b.dataset.add);save();notify('Produit retiré de votre demande.');}else add(b.dataset.add);}));
window.addEventListener('bismart:quote-toggle',e=>{const id=e.detail?.id;if(typeof id!=='string')return;if(selected.includes(id)){selected=selected.filter(value=>value!==id);save();notify('Produit retiré de votre demande.');}else add(id);});
window.addEventListener('bismart:quote-clear',()=>{if(!selected.length)return;selected=[];save();invalidateEmail();notify('Sélection de devis vidée.');});
updateCounts();
const menu=$('.menu-button');menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');$('#mobile-nav').classList.toggle('is-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Ouvrir le menu');$('#mobile-nav').classList.remove('is-open');menu.focus();}});
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const search=$('#product-search');const chips=$$('[data-filter]');let currentFilter='all';
function filter(){if(!search)return;const words=normalize(search.value.trim()).split(/\s+/).filter(Boolean);let count=0;$$('#product-grid .product-card').forEach(card=>{const hay=normalize(card.dataset.search);const shown=(currentFilter==='all'||card.dataset.category===currentFilter)&&words.every(word=>hay.includes(word));card.hidden=!shown;if(shown)count++;});$('.result-count').textContent=`${count} famille${count!==1?'s':''} de produits`;$('[data-filter="'+currentFilter+'"]').setAttribute('aria-pressed','true');chips.filter(c=>c.dataset.filter!==currentFilter).forEach(c=>c.setAttribute('aria-pressed','false'));$('.empty-state').hidden=count!==0;const url=new URL(location.href);if(currentFilter==='all')url.searchParams.delete('categorie');else url.searchParams.set('categorie',currentFilter);if(search.value.trim())url.searchParams.set('recherche',search.value.trim());else url.searchParams.delete('recherche');history.replaceState(null,'',url);}
if(search){const params=new URLSearchParams(location.search);if(chips.some(c=>c.dataset.filter===params.get('categorie')))currentFilter=params.get('categorie');search.value=params.get('recherche')||'';search.addEventListener('input',filter);chips.forEach(c=>c.addEventListener('click',()=>{currentFilter=c.dataset.filter;filter();}));$('#reset-filters')?.addEventListener('click',()=>{currentFilter='all';search.value='';filter();search.focus();});window.addEventListener('popstate',()=>{const p=new URLSearchParams(location.search);currentFilter=chips.some(c=>c.dataset.filter===p.get('categorie'))?p.get('categorie'):'all';search.value=p.get('recherche')||'';filter();});filter();}
const lightbox=$('.lightbox');$$('.gallery-trigger').forEach(b=>b.addEventListener('click',()=>{$('#lightbox-image').src=b.dataset.image;$('#lightbox-image').alt=b.dataset.title;$('#lightbox-title').textContent=b.dataset.title;lightbox.showModal();}));$('.close-lightbox')?.addEventListener('click',()=>lightbox.close());lightbox?.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
function invalidateEmail(){const preview=$('#email-preview');if(preview)preview.hidden=true;}
function renderSelection(){const list=$('#selected-products');if(!list||!catalogue.length)return;list.replaceChildren();const items=selected.map(id=>catalogue.find(p=>p.id===id)).filter(Boolean);$('.empty-selection').hidden=items.length>0;const waSel=$('#send-whatsapp-selection');if(waSel){waSel.hidden=items.length===0;if(items.length){const msg=`Bonjour Bismart,\n\nJe souhaite un devis pour les références suivantes :\n${items.map(p=>`• ${p.name} (× ${qtyOf(p.id)})`).join('\n')}\n\nMerci de me recontacter.`;waSel.href='https://wa.me/21692444736?text='+encodeURIComponent(msg);}}for(const p of items){const li=document.createElement('li'),name=document.createElement('span'),controls=document.createElement('div'),dec=document.createElement('button'),qval=document.createElement('span'),inc=document.createElement('button'),b=document.createElement('button');name.className='ct-sel-name';name.textContent=p.name;controls.className='ct-sel-controls';dec.type='button';dec.className='ct-qty-btn';dec.textContent='−';dec.setAttribute('aria-label',`Diminuer la quantité pour ${p.name}`);qval.className='ct-qty-val';qval.textContent=String(qtyOf(p.id));inc.type='button';inc.className='ct-qty-btn';inc.textContent='+';inc.setAttribute('aria-label',`Augmenter la quantité pour ${p.name}`);dec.addEventListener('click',()=>{quantities[p.id]=Math.max(1,qtyOf(p.id)-1);saveQty();renderSelection();invalidateEmail();});inc.addEventListener('click',()=>{quantities[p.id]=Math.min(999,qtyOf(p.id)+1);saveQty();renderSelection();invalidateEmail();});b.type='button';b.className='remove-product';b.textContent='Retirer';b.setAttribute('aria-label',`Retirer ${p.name}`);b.addEventListener('click',()=>{selected=selected.filter(id=>id!==p.id);delete quantities[p.id];saveQty();save();invalidateEmail();});controls.append(dec,qval,inc,b);li.append(name,controls);list.append(li);}}
const form=$('#quote-form');let emailBody='';
if(form){
 const needSelect=$('#need'),needChips=$$('[data-need-chip]'),profileInput=$('#profile'),profileChips=$$('[data-profile-chip]');
 const syncNeedChips=()=>needChips.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.needChip===needSelect?.value)));
 needChips.forEach(c=>c.addEventListener('click',()=>{if(!needSelect)return;needSelect.value=c.dataset.needChip;syncNeedChips();invalidateEmail();}));
 needSelect?.addEventListener('change',syncNeedChips);
 profileChips.forEach(c=>c.addEventListener('click',()=>{if(profileInput)profileInput.value=c.dataset.profileChip;profileChips.forEach(x=>x.setAttribute('aria-pressed',String(x===c)));invalidateEmail();}));
 const quickInput=$('#contact-quick-add'),quickResults=$('#contact-quick-results');
 function renderQuickResults(){
  if(!quickInput||!quickResults)return;
  const q=normalize(quickInput.value.trim());
  if(q.length<2||!catalogue.length){quickResults.hidden=true;quickResults.replaceChildren();return;}
  const words=q.split(/\s+/).filter(Boolean);
  const hits=catalogue.filter(p=>{const hay=normalize(p.name+' '+p.id);return words.every(w=>hay.includes(w));}).slice(0,7);
  quickResults.replaceChildren();
  if(!hits.length){const empty=document.createElement('div');empty.className='ct-quick-empty';empty.textContent='Aucune référence correspondante.';quickResults.append(empty);quickResults.hidden=false;return;}
  for(const item of hits){
   const btn=document.createElement('button');btn.type='button';btn.role='option';btn.className='ct-quick-item';
   const added=selected.includes(item.id);
   btn.innerHTML=`<span>${item.name.replace(/</g,'&lt;')}</span><b>${added?'✓ Ajouté':'+ Ajouter'}</b>`;
   btn.addEventListener('click',()=>{add(item.id);quickInput.value='';quickResults.hidden=true;quickResults.replaceChildren();});
   quickResults.append(btn);
  }
  quickResults.hidden=false;
 }
 quickInput?.addEventListener('input',renderQuickResults);
 document.addEventListener('click',e=>{if(quickResults&&!e.target.closest('.ct-quick-add'))quickResults.hidden=true;});
 fetch('/assets/catalogue.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(items=>{catalogue=items;selected=selected.filter(id=>catalogue.some(p=>p.id===id));const params=new URLSearchParams(location.search);const id=params.get('produit');if(id&&catalogue.some(p=>p.id===id)&&!selected.includes(id))selected.push(id);const need=params.get('besoin');if(['surface','chaufferie','regulation','solaire','autre'].includes(need))$('#need').value=need;else if(id)$('#need').value=catalogue.find(p=>p.id===id)?.category||'';syncNeedChips();save();}).catch(()=>{notify('Le catalogue n’a pas pu être chargé. Vous pouvez décrire vos références dans le message.');});
 form.addEventListener('input',invalidateEmail);form.addEventListener('change',invalidateEmail);
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const values=new FormData(form);const label=$('#need').selectedOptions[0].textContent;const profile=values.get('profile')?.trim()||'';const products=selected.map(id=>catalogue.find(p=>p.id===id)).filter(Boolean);emailBody=`Bonjour Bismart,\n\nJe souhaite obtenir un conseil et un devis pour mon projet.\n\nNom : ${values.get('name').trim()}\n${profile?`Profil : ${profile}\n`:''}Entreprise : ${values.get('company').trim()||'Non renseignée'}\nE-mail : ${values.get('email').trim()}\nTéléphone : ${values.get('phone').trim()||'Non renseigné'}\nVille du projet : ${values.get('location').trim()||'Non renseignée'}\nBesoin : ${label}\n\nProduits sélectionnés :\n${products.length?products.map(p=>`• ${p.name} (× ${qtyOf(p.id)})\n  ${location.origin}${p.url||'/produits/'+p.id+'/'}`).join('\n'):'Aucun produit présélectionné.'}\n\nDescription du projet :\n${values.get('message').trim()}\n\nMerci de me recontacter pour préciser les références, les quantités, les prix et les disponibilités.\n\nCordialement,\n${values.get('name').trim()}`;$('#email-body').textContent=emailBody;$('#open-email').href='mailto:commercial@bismart.tn?subject='+encodeURIComponent('Demande de devis — '+label)+'&body='+encodeURIComponent(emailBody);const openWa=$('#open-whatsapp');if(openWa)openWa.href='https://wa.me/21692444736?text='+encodeURIComponent(emailBody);const preview=$('#email-preview');preview.hidden=false;preview.focus();});
 $('#copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(emailBody);notify('Demande copiée. Collez-la dans un e-mail à commercial@bismart.tn.');}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('#email-body'));selection.removeAllRanges();selection.addRange(range);notify('Texte sélectionné. Utilisez la commande Copier de votre appareil.');}});
 $('#download-email').addEventListener('click',()=>{const blob=new Blob(['Destinataire : commercial@bismart.tn\n\n'+emailBody],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='demande-devis-bismart.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});}
$$('[data-map-embed]').forEach(box=>{
 box.querySelector('[data-map-load]')?.addEventListener('click',()=>{
  const src=box.dataset.mapEmbed;
  if(!src)return;
  const iframe=document.createElement('iframe');
  iframe.src=src;
  iframe.title='Localisation Bismart — 32 Avenue Habib Bourguiba, Nouvelle Ariana';
  iframe.loading='lazy';
  iframe.referrerPolicy='no-referrer-when-downgrade';
  iframe.allowFullscreen=true;
  box.classList.add('is-loaded');
  box.replaceChildren(iframe);
 });
});
window.addEventListener('storage',e=>{if(e.key===key){try{const v=JSON.parse(e.newValue||'[]');selected=Array.isArray(v)?v.filter(id=>typeof id==='string'):[];}catch{selected=[];}updateCounts();renderSelection();invalidateEmail();}});
$$('[data-carousel]').forEach(carousel=>{const vp=carousel.querySelector('[data-carousel-viewport]'),track=carousel.querySelector('[data-carousel-track]');if(!vp||!track)return;let paused=false,last=0,pos=vp.scrollLeft;const half=()=>track.scrollWidth/2;const tick=t=>{if(!last)last=t;const dt=Math.min(50,t-last);last=t;const h=half();if(!paused&&h>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){pos+=dt*0.065;if(pos>=h)pos-=h;vp.scrollLeft=pos;}requestAnimationFrame(tick);};requestAnimationFrame(tick);const pause=()=>{paused=true;pos=vp.scrollLeft;},resume=()=>{pos=vp.scrollLeft;paused=false;last=0;};carousel.addEventListener('mouseenter',pause);carousel.addEventListener('mouseleave',resume);carousel.addEventListener('focusin',pause);carousel.addEventListener('focusout',resume);vp.addEventListener('touchstart',pause,{passive:true});vp.addEventListener('touchend',()=>setTimeout(resume,2200),{passive:true});const step=dir=>{pause();const cardW=(track.firstElementChild?.getBoundingClientRect().width || 290)+parseFloat(getComputedStyle(track).columnGap),h=half();if(dir<0&&vp.scrollLeft<=cardW){vp.scrollLeft+=h;pos=vp.scrollLeft;}vp.scrollBy({left:dir*cardW,behavior:'smooth'});setTimeout(resume,900);};carousel.querySelector('[data-carousel-prev]')?.addEventListener('click',()=>step(-1));carousel.querySelector('[data-carousel-next]')?.addEventListener('click',()=>step(1));});
$$('[data-schematic]').forEach(root=>{
 const tabs=[...root.querySelectorAll('[data-schematic-tab]')],panels=[...root.querySelectorAll('[data-schematic-panel]')];
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
  const id=tab.dataset.schematicTab;
  tabs.forEach(t=>t.setAttribute('aria-selected',String(t===tab)));
  panels.forEach(p=>p.hidden=p.dataset.schematicPanel!==id);
 }));
 panels.forEach(panel=>{
  const triggers=[...panel.querySelectorAll('[data-hotspot]')],cards=[...panel.querySelectorAll('[data-inspector-panel]')];
  triggers.forEach(btn=>btn.addEventListener('click',()=>{
   const num=btn.dataset.hotspot;
   triggers.forEach(t=>{const on=t.dataset.hotspot===num;t.classList.toggle('is-active',on);t.setAttribute('aria-pressed',String(on));});
   cards.forEach(c=>c.hidden=c.dataset.inspectorPanel!==num);
  }));
 });
});
$$('[data-showcase]').forEach(root=>{
 const tabs=[...root.querySelectorAll('[data-showcase-tab]')],panels=[...root.querySelectorAll('[data-showcase-panel]')],cta=root.querySelector('[data-showcase-cta]');
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
  const id=tab.dataset.showcaseTab;
  tabs.forEach(t=>t.setAttribute('aria-selected',String(t===tab)));
  panels.forEach(p=>p.hidden=p.dataset.showcasePanel!==id);
  if(cta&&tab.dataset.showcaseHref){cta.href=tab.dataset.showcaseHref;cta.textContent=tab.dataset.showcaseLabel;}
 }));
});
const est=$('[data-floor-estimator]');
if(est){
 const range=$('#est-area'),num=$('#est-area-num'),readout=$('#est-area-readout'),tubeOut=$('#est-tube-m'),coilsOut=$('#est-coils'),loopsOut=$('#est-loops'),powerOut=$('#est-power'),waBtn=$('#est-whatsapp');
 const pitchBtns=[...est.querySelectorAll('[data-est-pitch]')],tubeBtns=[...est.querySelectorAll('[data-est-tube]')];
 const factors={'10':10.0,'15':6.7,'20':5.0};
 let pitch='15',tube='copert';
 function compute(){
  const area=Math.max(10,Math.min(2000,Number(num.value)||100));
  if(area<=500)range.value=area;
  const meters=Math.round((area*(factors[pitch]||6.7))/5)*5;
  const coils=Math.max(1,Math.ceil(meters/200));
  const loops=Math.max(1,Math.ceil(meters/90));
  const kw=(area*0.07).toFixed(1).replace('.',',');
  const tubeLabel=tube==='copex'?'Copex (PE-Xc)':'Copert (PE-RT)';
  readout.textContent=`${area} m²`;
  tubeOut.textContent=`~${meters} m`;
  coilsOut.textContent=`soit env. ${coils} couronne${coils>1?'s':''} de 200 m`;
  loopsOut.textContent=`${loops} boucle${loops>1?'s':''}`;
  powerOut.textContent=`~${kw} kW`;
  const msg=`Bonjour Bismart,\n\nJe prépare un projet de plancher chauffant :\n• Surface estimée : ${area} m²\n• Pas de pose envisagé : ${pitch} cm\n• Tube : ${tubeLabel}\n• Ordre de grandeur : ~${meters} m (~${loops} boucles, ~${kw} kW)\n\nPouvez-vous me conseiller et m’établir un devis ?`;
  if(waBtn)waBtn.href='https://wa.me/21692444736?text='+encodeURIComponent(msg);
 }
 range?.addEventListener('input',()=>{num.value=range.value;compute();});
 num?.addEventListener('input',compute);
 pitchBtns.forEach(b=>b.addEventListener('click',()=>{pitch=b.dataset.estPitch;pitchBtns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));compute();}));
 tubeBtns.forEach(b=>b.addEventListener('click',()=>{tube=b.dataset.estTube;tubeBtns.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));compute();}));
 $('#est-add-kit')?.addEventListener('click',()=>{
  const tubeId=tube==='copex'?'copex-tubes-plastiques':'copert-et-copex-tubes-plastiques';
  const kit=[tubeId,'cofloor-systeme-de-dalle-a-plots'];
  let added=0;
  for(const id of kit){if(!selected.includes(id)){selected.push(id);added++;}}
  save();
  notify(added?'Tube et dalle Cofloor ajoutés à votre demande de devis.':'Ces composants sont déjà dans votre demande de devis.');
 });
 compute();
}
$$('[data-gallery-filter]').forEach(root=>{
 const tabs=[...root.querySelectorAll('[data-gal-tab]')],items=[...root.querySelectorAll('[data-gallery-item]')];
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
  const val=tab.dataset.galTab;
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
  items.forEach(item=>item.hidden=val!=='all'&&item.dataset.galleryItem!==val);
 }));
});
$$('[data-yt-player]').forEach(box=>{
 const btn=box.querySelector('[data-yt-trigger]');
 btn?.addEventListener('click',()=>{
  const id=box.dataset.ytPlayer;
  if(!id||box.classList.contains('is-playing'))return;
  const iframe=document.createElement('iframe');
  iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
  iframe.title=box.dataset.ytTitle||'Vidéo Bismart TV';
  iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen=true;
  iframe.loading='lazy';
  box.classList.add('is-playing');
  box.replaceChildren(iframe);
 });
});
const reveals=$$('[data-reveal]');
if(reveals.length&&'IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.documentElement.classList.add('has-reveal');
 const io=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting){entry.target.classList.add('is-revealed');io.unobserve(entry.target);}
  }
 },{rootMargin:'0px 0px -8% 0px',threshold:0.06});
 reveals.forEach(el=>{
  const rect=el.getBoundingClientRect();
  if(rect.top<window.innerHeight*0.92)el.classList.add('is-revealed');
  else io.observe(el);
 });
}
})();
