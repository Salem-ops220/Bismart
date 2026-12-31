(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const brandLogo=$('.site-header .brand-logo');
if(brandLogo){
 const finishLogo=e=>{
  if(e.animationName==='brand-settle')document.documentElement.classList.remove('brand-enter');
  if(e.animationName==='brand-shift')brandLogo.classList.remove('is-waving');
 };
 brandLogo.addEventListener('animationend',finishLogo);
 brandLogo.addEventListener('animationcancel',finishLogo);
 brandLogo.parentElement.addEventListener('pointerenter',e=>{
  if(e.pointerType==='touch'||!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)return;
  if(!brandLogo.getAnimations({subtree:true}).length)brandLogo.classList.add('is-waving');
 });
}
const assetVer=$('meta[name="asset-version"]')?.content||'';
const verUrl=u=>assetVer?`${u}?v=${encodeURIComponent(assetVer)}`:u;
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
function save(){invalidateEmail();try{localStorage.setItem(key,JSON.stringify(selected));}catch{notify('Le stockage est indisponible. Votre sélection reste disponible sur cette page.');}updateCounts();renderSelection();window.dispatchEvent(new CustomEvent('bismart:quote-changed'));}
function add(id){if(!selected.includes(id)){selected.push(id);save();notify('Produit ajouté à votre demande de devis.');}else notify('Ce produit est déjà dans votre demande.');}
$$('[data-add]').filter(b=>!b.classList.contains('catalogue-add')).forEach(b=>b.addEventListener('click',()=>{if(b.classList.contains('family-quote')&&selected.includes(b.dataset.add))$('.open-basket').click();else if(b.classList.contains('pc-quote-btn')&&selected.includes(b.dataset.add)){selected=selected.filter(id=>id!==b.dataset.add);delete quantities[b.dataset.add];saveQty();save();notify('Produit retiré de votre demande.');}else add(b.dataset.add);}));
window.addEventListener('bismart:quote-add',e=>{
 const id=e.detail?.id;
 if(typeof id!=='string')return;
 const qty=e.detail.qty;
 if(!selected.includes(id)&&selected.length>=100){notify('Votre sélection contient déjà 100 articles.');return;}
 if(Number.isInteger(qty)&&qty>0&&qty<=999){
  quantities[id]=qty;saveQty();
  if(selected.includes(id)){save();notify('Quantité mise à jour.');return;}
 }
 if(!selected.includes(id))add(id);
});
window.addEventListener('bismart:quote-toggle',e=>{const id=e.detail?.id;if(typeof id!=='string')return;if(selected.includes(id)){selected=selected.filter(value=>value!==id);delete quantities[id];saveQty();save();notify('Produit retiré de votre demande.');}else add(id);});
window.addEventListener('bismart:quote-clear',()=>{if(!selected.length)return;selected=[];save();invalidateEmail();notify('Sélection de devis vidée.');});
updateCounts();
const menu=$('.menu-button');menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');$('#mobile-nav').classList.toggle('is-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Ouvrir le menu');$('#mobile-nav').classList.remove('is-open');menu.focus();}});
$$('.nav-dropdown').forEach(dd=>{
 const trigger=dd.querySelector('.nav-dropdown-trigger'),items=[...dd.querySelectorAll('.nav-dropdown-menu a')];
 dd.addEventListener('keydown',e=>{
  if(!items.length)return;
  const idx=items.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();items[idx<0?0:(idx+1)%items.length].focus();}
  else if(e.key==='ArrowUp'&&idx>=0){e.preventDefault();(idx===0?trigger:items[idx-1])?.focus();}
  else if(e.key==='Escape'){trigger?.focus();trigger?.blur();}
 });
});
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const search=$('#product-search');const chips=$$('[data-filter]');let currentFilter='all';
function filter(){if(!search)return;const words=normalize(search.value.trim()).split(/\s+/).filter(Boolean);let count=0;$$('#product-grid .product-card').forEach(card=>{const hay=normalize(card.dataset.search);const shown=(currentFilter==='all'||card.dataset.category===currentFilter)&&words.every(word=>hay.includes(word));card.hidden=!shown;if(shown)count++;});$('.result-count').textContent=`${count} famille${count!==1?'s':''} de produits`;$('[data-filter="'+currentFilter+'"]').setAttribute('aria-pressed','true');chips.filter(c=>c.dataset.filter!==currentFilter).forEach(c=>c.setAttribute('aria-pressed','false'));$('.empty-state').hidden=count!==0;const url=new URL(location.href);if(currentFilter==='all')url.searchParams.delete('categorie');else url.searchParams.set('categorie',currentFilter);if(search.value.trim())url.searchParams.set('recherche',search.value.trim());else url.searchParams.delete('recherche');history.replaceState(null,'',url);}
if(search){const params=new URLSearchParams(location.search);if(chips.some(c=>c.dataset.filter===params.get('categorie')))currentFilter=params.get('categorie');search.value=params.get('recherche')||'';search.addEventListener('input',filter);chips.forEach(c=>c.addEventListener('click',()=>{currentFilter=c.dataset.filter;filter();}));$('#reset-filters')?.addEventListener('click',()=>{currentFilter='all';search.value='';filter();search.focus();});window.addEventListener('popstate',()=>{const p=new URLSearchParams(location.search);currentFilter=chips.some(c=>c.dataset.filter===p.get('categorie'))?p.get('categorie'):'all';search.value=p.get('recherche')||'';filter();});filter();}
const lightbox=$('.lightbox');$$('.gallery-trigger').forEach(b=>b.addEventListener('click',()=>{$('#lightbox-image').src=b.dataset.image;$('#lightbox-image').alt=b.dataset.title;$('#lightbox-title').textContent=b.dataset.title;lightbox.showModal();}));$('.close-lightbox')?.addEventListener('click',()=>lightbox.close());lightbox?.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
function invalidateEmail(){const preview=$('#email-preview');if(preview)preview.hidden=true;const ok=$('#quote-success');if(ok)ok.hidden=true;const ce=$('#contact-error');if(ce)ce.hidden=true;}
function renderSelection(){const list=$('#selected-products');if(!list||!catalogue.length)return;list.replaceChildren();const items=selected.map(id=>catalogue.find(p=>p.id===id)).filter(Boolean);$('.empty-selection').hidden=items.length>0;const msgHint=$('#message-hint'),msgErr=$('#message-error');if(msgHint)msgHint.textContent=items.length?'(facultatif)':'(si aucun produit sélectionné)';if(msgErr&&items.length)msgErr.hidden=true;for(const p of items){const li=document.createElement('li'),name=document.createElement('span'),controls=document.createElement('div'),dec=document.createElement('button'),qval=document.createElement('span'),inc=document.createElement('button'),b=document.createElement('button');name.className='ct-sel-name';name.textContent=p.name;controls.className='ct-sel-controls';dec.type='button';dec.className='ct-qty-btn';dec.textContent='−';dec.setAttribute('aria-label',`Diminuer la quantité pour ${p.name}`);qval.className='ct-qty-val';qval.textContent=String(qtyOf(p.id));inc.type='button';inc.className='ct-qty-btn';inc.textContent='+';inc.setAttribute('aria-label',`Augmenter la quantité pour ${p.name}`);dec.addEventListener('click',()=>{quantities[p.id]=Math.max(1,qtyOf(p.id)-1);saveQty();renderSelection();invalidateEmail();});inc.addEventListener('click',()=>{quantities[p.id]=Math.min(999,qtyOf(p.id)+1);saveQty();renderSelection();invalidateEmail();});b.type='button';b.className='remove-product';b.textContent='Retirer';b.setAttribute('aria-label',`Retirer ${p.name}`);b.addEventListener('click',()=>{selected=selected.filter(id=>id!==p.id);delete quantities[p.id];saveQty();save();invalidateEmail();});controls.append(dec,qval,inc,b);li.append(name,controls);list.append(li);}}
const form=$('#quote-form');let emailBody='';
if(form){
 const formLoadedAt=Date.now();
 let isSubmittingQuote=false;
 const needSelect=$('#need'),needChips=$$('[data-need-chip]'),needError=$('#need-error'),profileInput=$('#profile'),profileChips=$$('[data-profile-chip]');
 const syncNeedChips=()=>{needChips.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.needChip===needSelect?.value)));if(needError&&needSelect?.value)needError.hidden=true;};
 needChips.forEach(c=>c.addEventListener('click',()=>{if(!needSelect)return;needSelect.value=c.dataset.needChip;syncNeedChips();invalidateEmail();}));
 needSelect?.addEventListener('change',syncNeedChips);
 profileChips.forEach(c=>c.addEventListener('click',()=>{if(profileInput)profileInput.value=c.dataset.profileChip;profileChips.forEach(x=>x.setAttribute('aria-pressed',String(x===c)));invalidateEmail();}));
 const quickInput=$('#contact-quick-add'),quickResults=$('#contact-quick-results');let quickIdx=-1;
 function setQuickActive(next){
  if(!quickResults)return;
  const opts=[...quickResults.querySelectorAll('.ct-quick-item')];
  if(!opts.length){quickIdx=-1;return;}
  quickIdx=(next+opts.length)%opts.length;
  opts.forEach((el,i)=>el.classList.toggle('is-active',i===quickIdx));
  opts[quickIdx].scrollIntoView({block:'nearest'});
 }
 function renderQuickResults(){
  if(!quickInput||!quickResults)return;
  const q=normalize(quickInput.value.trim());
  quickIdx=-1;
  if(q.length<2||!catalogue.length){quickResults.hidden=true;quickResults.replaceChildren();return;}
  const words=q.split(/\s+/).filter(Boolean);
  const hits=catalogue.filter(p=>{const hay=normalize(p.name+' '+p.id);return words.every(w=>hay.includes(w));}).slice(0,7);
  quickResults.replaceChildren();
  if(!hits.length){const empty=document.createElement('div');empty.className='ct-quick-empty';empty.textContent='Aucune référence correspondante.';quickResults.append(empty);quickResults.hidden=false;return;}
  for(const item of hits){
   const btn=document.createElement('button');btn.type='button';btn.role='option';btn.className='ct-quick-item';
   const added=selected.includes(item.id);
   btn.innerHTML=`<span>${item.name.replace(/</g,'&lt;')}</span><b>${added?'✓ Ajouté':'+ Ajouter'}</b>`;
   btn.addEventListener('click',()=>{add(item.id);quickInput.value='';invalidateEmail();quickResults.hidden=true;quickResults.replaceChildren();quickIdx=-1;});
   quickResults.append(btn);
  }
  quickResults.hidden=false;
 }
 quickInput?.addEventListener('input',renderQuickResults);
 quickInput?.addEventListener('keydown',e=>{
  if(!quickResults||quickResults.hidden)return;
  const opts=[...quickResults.querySelectorAll('.ct-quick-item')];
  if(e.key==='ArrowDown'){e.preventDefault();setQuickActive(quickIdx+1);}
  else if(e.key==='ArrowUp'){e.preventDefault();setQuickActive(quickIdx<=0?opts.length-1:quickIdx-1);}
  else if(e.key==='Enter'&&opts.length){e.preventDefault();(opts[quickIdx>=0?quickIdx:0]).click();}
  else if(e.key==='Escape'){quickResults.hidden=true;quickIdx=-1;}
 });
 document.addEventListener('click',e=>{if(quickResults&&!e.target.closest('.ct-quick-add')){quickResults.hidden=true;quickIdx=-1;}});
 const actions=form.querySelectorAll('button[type="submit"]');
 actions.forEach(button=>button.disabled=true);
 fetch(verUrl('/assets/catalogue.json'),{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(items=>{catalogue=items;selected=selected.filter(id=>catalogue.some(p=>p.id===id));const params=new URLSearchParams(location.search);const id=params.get('produit');if(id&&catalogue.some(p=>p.id===id)&&!selected.includes(id))selected.push(id);const need=params.get('besoin');if(['surface','chaufferie','regulation','solaire','autre'].includes(need))$('#need').value=need;else if(id)$('#need').value=catalogue.find(p=>p.id===id)?.category||'';syncNeedChips();save();}).catch(()=>{const warning=$('.empty-selection');
 warning.hidden=false;
 warning.textContent='Catalogue indisponible. Vos produits ne seront pas inclus. Indiquez les références et quantités dans votre message.';
 quickInput.disabled=true;
 }).finally(()=>actions.forEach(button=>button.disabled=false));
 form.addEventListener('input',()=>{
  invalidateEmail();
  if($('#message').value.trim())$('#message-error').hidden=true;
 });
 form.addEventListener('change',invalidateEmail);
 form.addEventListener('invalid',()=>{form.querySelector('details').open=true;},true);
 quickInput.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const products=selected.map(id=>catalogue.find(p=>p.id===id)).filter(Boolean);
  if(quickInput.value.trim()&&!quickInput.disabled){
   quickInput.focus();
   renderQuickResults();
   notify('Choisissez un produit ou effacez la recherche avant de continuer.');
   return;
  }
  const message=$('#message').value.trim();
  if(!products.length&&!message){
   $('#message-error').hidden=false;
   $('#message').focus();
   return;
  }
  const values=new FormData(form);
  const label=needSelect.value?needSelect.selectedOptions[0].textContent:'';
  const info=[['name','Nom'],['company','Entreprise'],['phone','Téléphone'],['email','E-mail'],['location','Ville'],['profile','Profil']]
   .filter(([key])=>values.get(key)?.trim()).map(([key,title])=>title+' : '+values.get(key).trim());
  const lines=products.map(p=>'• '+p.name+' × '+qtyOf(p.id));
  emailBody=['Bonjour Bismart,','Je souhaite obtenir un devis'+(label?' pour '+label:'')+'.',
   lines.join('\n'),message,info.join('\n'),'Merci de me confirmer les prix et les disponibilités.'].filter(Boolean).join('\n\n');
  $('#email-body').textContent=emailBody;
  const body=encodeURIComponent(emailBody);
  const email=$('#open-email'),wa=$('#open-whatsapp');
  const recipient='commercial@bismart.tn';
  const subject=encodeURIComponent('Demande de devis'+(label?' — '+label:''));
  const gmail=$('#quote-gmail'),outlook=$('#quote-outlook');
  const drafts=[
   [email,'mailto:'+recipient+'?subject='+subject+'&body='],
   [gmail,'https://mail.google.com/mail/?view=cm&fs=1&to='+recipient+'&su='+subject+'&body='],
   [outlook,'https://outlook.live.com/mail/0/deeplink/compose?to='+recipient+'&subject='+subject+'&body='],
   [wa,'https://wa.me/21692444736?text=']
  ];
  const long=drafts.some(([,prefix])=>prefix.length+body.length>1900);
  for(const [link,prefix] of drafts)link.href=prefix+(long?'':body);
  const help=$('#quote-help');
  help.textContent=long?'Message long. Copiez le texte puis collez-le dans votre messagerie avant l’envoi.':'Choisissez votre messagerie pour ouvrir un brouillon. Si rien ne s’ouvre, copiez le message.';
  email.onclick=()=>{if(!long)help.textContent='Si aucune application ne s’ouvre, choisissez Gmail ou Outlook.com, ou copiez le message.';};
  const preview=$('#email-preview');
  const successBox=$('#quote-success');
  const contactErr=$('#contact-error');
  const channel=e.submitter?.value||'direct';
  if(channel==='direct'){
   if(isSubmittingQuote)return;
   const phoneVal=String(values.get('phone')||'').trim();
   const emailVal=String(values.get('email')||'').trim();
   const phoneDigits=phoneVal.replace(/\D+/g,'');
   const hasEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
   if(emailVal&&!hasEmail){
    form.querySelector('details').open=true;
    if(contactErr){contactErr.textContent='L’adresse e-mail saisie semble invalide.';contactErr.hidden=false;}
    $('#email').focus();
    return;
   }
   if(!hasEmail&&phoneDigits.length<6){
    form.querySelector('details').open=true;
    if(contactErr){contactErr.textContent='Indiquez votre téléphone/WhatsApp ou votre e-mail pour recevoir notre réponse.';contactErr.hidden=false;}
    $('#phone').focus();
    return;
   }
   if(contactErr)contactErr.hidden=true;
   const directBtn=form.querySelector('button[value="direct"]');
   const directSpan=directBtn?.querySelector('span');
   const prevLabel=directSpan?.textContent||'Envoyer la demande';
   isSubmittingQuote=true;
   actions.forEach(b=>b.disabled=true);
   if(directSpan)directSpan.textContent='Envoi en cours…';
   try{
    const payload={
     name:String(values.get('name')||'').trim(),
     company:String(values.get('company')||'').trim(),
     phone:phoneVal,
     email:emailVal,
     location:String(values.get('location')||'').trim(),
     profile:String(values.get('profile')||'').trim(),
     need:needSelect.value||'',
     needLabel:label,
     message,
     website:String(values.get('website')||'').trim(),
     startedAt:formLoadedAt,
     items:products.map(p=>({id:p.id,reference:p.reference||'',name:p.name,brand:p.brand||'',qty:qtyOf(p.id)}))
    };
    const res=await fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const out=await res.json().catch(()=>({}));
    if(res.ok&&out?.ok){
     if(preview)preview.hidden=true;
     if(successBox){
      $('#quote-success-ref').textContent=out.reference||'';
      $('#quote-success-msg').textContent=out.message||'Votre demande a bien été envoyée à commercial@bismart.tn.';
      const swa=$('#quote-success-wa');
      if(swa)swa.href='https://wa.me/21692444736?text='+(long?encodeURIComponent(`Bonjour Bismart, je viens d’envoyer la demande ${out.reference||''} depuis votre site.`):body);
      successBox.hidden=false;
      successBox.focus({preventScroll:true});
      successBox.scrollIntoView({block:'nearest'});
     }
     notify('Demande de devis envoyée à commercial@bismart.tn.');
     return;
    }
    if((res.status===400||res.status===429)&&out?.message){
     form.querySelector('details').open=true;
     if(contactErr){contactErr.textContent=out.message;contactErr.hidden=false;}
     if(out.field&&$('#'+out.field))$('#'+out.field).focus();
     return;
    }
    throw new Error(out?.message||'Envoi indisponible');
   }catch(err){
    notify('Envoi direct indisponible — utilisez WhatsApp ou le brouillon e-mail ci-dessous.');
    if(help)help.textContent=(err?.message?err.message+' ':'')+'Envoyez votre demande via WhatsApp, Gmail, Outlook ou copiez le texte ci-dessous.';
    if(successBox)successBox.hidden=true;
    preview.hidden=false;
    $('#email-preview-heading').textContent='Envoyer votre demande';
    preview.focus({preventScroll:true});
    preview.scrollIntoView({block:'start'});
   }finally{
    isSubmittingQuote=false;
    actions.forEach(b=>b.disabled=false);
    if(directSpan)directSpan.textContent=prevLabel;
   }
   return;
  }
  if(successBox)successBox.hidden=true;
  preview.hidden=false;
  if(!long&&channel==='whatsapp')wa.click();
  $('#email-preview-heading').textContent=channel==='email'?'Envoyer par e-mail':'Aperçu de votre demande';
  preview.focus({preventScroll:true});
  preview.scrollIntoView({block:'start'});
 });
 $('#copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(emailBody);notify('Demande copiée. Collez-la dans un e-mail à commercial@bismart.tn.');}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('#email-body'));selection.removeAllRanges();selection.addRange(range);notify('Texte sélectionné. Utilisez la commande Copier de votre appareil.');}});
 $('#download-email').addEventListener('click',()=>{const blob=new Blob(['Destinataire : commercial@bismart.tn\n\n'+emailBody],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='demande-devis-bismart.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});}
const catNames={surface:'Surface chauffante',chaufferie:'Local chaufferie',regulation:'Équilibrage hydraulique',solaire:'Solaire thermique'};
async function ensureCatalogue(){
 if(catalogue.length)return catalogue;
 try{const r=await fetch(verUrl('/assets/catalogue.json'),{cache:'force-cache'});if(r.ok)catalogue=await r.json();}catch{}
 return catalogue;
}
function resolveQuoteItems(){
 return selected.map(id=>{
  const item=catalogue.find(p=>p.id===id);
  const [pid,ref]=id.split('::');
  const fallbackName=ref?`${pid} — Réf. ${ref}`:pid;
  return {
   id,
   reference:item?.reference||ref||'Famille complète',
   name:item?.name||fallbackName,
   brand:item?.brand||'—',
   category:catNames[item?.category]||item?.category||'—',
   qty:qtyOf(id),
   url:location.origin+(item?.url||`/produits/${pid}/`)
  };
 });
}
const csvCell=v=>`"${String(v??'').replace(/"/g,'""')}"`;
async function exportQuoteCsv(){
 if(!selected.length){notify('Ajoutez au moins un produit avant d’exporter.');return;}
 await ensureCatalogue();
 const rows=resolveQuoteItems();
 const header=['Référence','Produit','Marque','Univers','Quantité','Fiche produit'].map(csvCell).join(';');
 const lines=rows.map(r=>[r.reference,r.name,r.brand,r.category,r.qty,r.url].map(csvCell).join(';'));
 const csv='\uFEFF'+[header,...lines].join('\r\n');
 const dateStr=new Date().toISOString().slice(0,10);
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=`bon-devis-bismart-${dateStr}.csv`;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 notify(`Export CSV téléchargé (${rows.length} ligne${rows.length>1?'s':''}).`);
}
const escHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function printQuoteSheet(){
 if(!selected.length){notify('Ajoutez au moins un produit avant d’imprimer.');return;}
 await ensureCatalogue();
 const rows=resolveQuoteItems();
 const totalQty=rows.reduce((n,r)=>n+r.qty,0);
 const dateLabel=new Intl.DateTimeFormat('fr-TN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
 let metaRows='';
 if(form){
  const g=sel=>($(sel)?.value||'').trim();
  const needTxt=$('#need')?.value?$('#need').selectedOptions[0]?.textContent:'';
  const pairs=[['Demandeur',g('#name')],['Profil',g('#profile')],['Entreprise / Cabinet',g('#company')],['Téléphone / WhatsApp',g('#phone')],['E-mail',g('#email')],['Ville / Gouvernorat',g('#location')],['Solution recherchée',needTxt]].filter(([,v])=>v);
  const desc=g('#message');
  if(pairs.length||desc){
   metaRows=`<div class="pqs-meta"><h3>Coordonnées &amp; Projet</h3><dl>${pairs.map(([k,v])=>`<div><dt>${escHtml(k)}</dt><dd>${escHtml(v)}</dd></div>`).join('')}</dl>${desc?`<p class="pqs-desc"><strong>Description :</strong> ${escHtml(desc)}</p>`:''}</div>`;
  }
 }
 let sheet=$('#print-quote-sheet');
 if(!sheet){sheet=document.createElement('section');sheet.id='print-quote-sheet';sheet.className='print-quote-sheet';sheet.setAttribute('aria-hidden','true');document.body.append(sheet);}
 sheet.innerHTML=`<div class="pqs-head"><div><img src="/assets/logo-bismart.png" alt="Bismart" class="pqs-logo"><p class="pqs-sub">Solutions thermiques · Chauffage, régulation &amp; hydraulique</p></div><div class="pqs-doc"><h1>Bon de demande de devis</h1><p>Date : ${escHtml(dateLabel)}</p><p>${rows.length} ligne${rows.length>1?'s':''} · ${totalQty} unité${totalQty>1?'s':''}</p></div></div>${metaRows}<table class="pqs-table"><thead><tr><th>#</th><th>Référence</th><th>Produit / Désignation</th><th>Marque</th><th>Univers</th><th>Qté</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td><code>${escHtml(r.reference)}</code></td><td>${escHtml(r.name)}</td><td>${escHtml(r.brand)}</td><td>${escHtml(r.category)}</td><td class="pqs-qty">${r.qty}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="5">Total quantité demandée</td><td class="pqs-qty">${totalQty}</td></tr></tfoot></table><p class="pqs-note">Document préparé depuis le catalogue technique Bismart. Prix, disponibilité et compatibilité technique à confirmer par notre équipe.</p><footer class="pqs-footer"><strong>Bismart Tunisie</strong> · 32 Avenue Habib Bourguiba, Nouvelle Ariana 2080 · Tél. +216 71 718 323 / +216 92 444 736 · commercial@bismart.tn · technique@bismart.tn</footer>`;
 window.print();
}
$$('[data-quote-csv]').forEach(b=>b.addEventListener('click',exportQuoteCsv));
$$('[data-quote-print]').forEach(b=>b.addEventListener('click',printQuoteSheet));
const basket=$('.product-basket');
if(basket){
 const open=$('.open-basket'),items=$('.basket-items');
 function syncBasket(){
  const countEl=$('[data-basket-count]');
  if(countEl)countEl.textContent=selected.length;
  const family=$('.family-quote');
  if(family)family.textContent=selected.includes(family.dataset.add)?'Voir mon devis':'Ajouter la gamme';
  if(basket.open)renderBasket();
 }
 function total(){
  const n=selected.reduce((sum,id)=>sum+qtyOf(id),0);
  $('[data-basket-total]').textContent=n?n+' unité'+(n>1?'s':'')+' · Prix sur demande':'Votre devis est vide.';
  const csvBtn=basket.querySelector('[data-quote-csv]');
  const printBtn=basket.querySelector('[data-quote-print]');
  if(csvBtn)csvBtn.disabled=!n;
  if(printBtn)printBtn.disabled=!n;
 }
 function renderBasket(){
  items.replaceChildren();
  const rows=resolveQuoteItems();
  if(!rows.length){
   const empty=document.createElement('p');
   empty.className='basket-empty';
   empty.textContent='Aucun produit sélectionné pour le moment. Ajoutez des gammes ou références depuis le catalogue.';
   items.append(empty);
   total();
   return;
  }
  for(const row of rows){
   const line=document.createElement('article');
   line.innerHTML='<small></small><a></a><div><button type="button">−</button><input type="number" min="1" max="999" inputmode="numeric"><button type="button">+</button><button type="button">Retirer</button></div>';
   const link=line.querySelector('a'),qty=line.querySelector('input');
   const [minus,plus,remove]=line.querySelectorAll('button');
   link.textContent=row.name;
   link.href=row.url;
   line.querySelector('small').textContent=row.brand+' / '+row.category;
   qty.value=row.qty;
   [minus,qty,plus,remove].forEach((el,i)=>el.setAttribute('aria-label',['Réduire la quantité','Quantité','Augmenter la quantité','Retirer'][i]+' · '+row.name));
   function change(n){
    quantities[row.id]=Math.max(1,Math.min(999,Math.floor(Number(n)||1)));
    qty.value=qtyOf(row.id);
    saveQty();total();
   }
   minus.onclick=()=>change(qtyOf(row.id)-1);
   plus.onclick=()=>change(qtyOf(row.id)+1);
   qty.onchange=()=>change(qty.value);
   remove.onclick=()=>{
    selected=selected.filter(id=>id!==row.id);
    delete quantities[row.id];saveQty();save();
    basket.querySelector('[data-close-basket]').focus();
   };
   items.append(line);
  }
  total();
 }
 async function openBasketDrawer(){
  basket.showModal();
  items.textContent='Chargement…';
  await ensureCatalogue();
  renderBasket();
 }
 if(open)open.onclick=openBasketDrawer;
 const headerQuote=$('.site-header .nav-actions a.btn');
 if(headerQuote){
  headerQuote.addEventListener('click',e=>{
   if(!selected.length||location.pathname==='/contact/')return;
   e.preventDefault();
   openBasketDrawer();
  });
 }
 basket.querySelector('[data-close-basket]').onclick=()=>basket.close();
 basket.onclick=e=>{const r=basket.getBoundingClientRect();if(e.target===basket&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))basket.close();};
 window.addEventListener('bismart:quote-changed',syncBasket);
 window.addEventListener('storage',e=>{
  if(e.key===qtyKey){try{quantities=JSON.parse(e.newValue)||{}}catch{quantities={}}}
  if(e.key===qtyKey||e.key===key)syncBasket();
 });
 syncBasket();
}
const syncScrollState=()=>document.body.classList.toggle('is-scrolled',window.scrollY>180);
window.addEventListener('scroll',syncScrollState,{passive:true});
syncScrollState();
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
 const viewer=root.querySelector('.album-view');
 if(!viewer)return;
 const strip=viewer.querySelector('.album-strip'),image=viewer.querySelector('.album-stage img');
 let index=0,origin;
 function showPhoto(n){
  const photos=strip.children;
  index=(n+photos.length)%photos.length;
  const active=photos[index];
  image.src=active.dataset.src;
  image.alt=active.getAttribute('aria-label');
  viewer.querySelector('.album-info span').textContent=image.alt;
  viewer.querySelector('.album-info b').textContent=(index+1)+' / '+photos.length;
  for(const thumb of photos)thumb.setAttribute('aria-pressed',String(thumb===active));
  strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
 }
 for(const item of items)item.querySelector('.album-open').addEventListener('click',()=>{
  viewer.querySelector('strong').textContent=item.querySelector('.album-title').textContent;
  strip.replaceChildren(item.querySelector('template').content.cloneNode(true));
  viewer.classList.toggle('album-single',strip.children.length===1);
  viewer.showModal();
  showPhoto(0);
 });
 viewer.querySelector('[data-close-album]').onclick=()=>viewer.close();
 viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>showPhoto(index+Number(b.dataset.step)));
 strip.onclick=e=>{
  const thumb=e.target.closest('button');
  if(thumb)showPhoto([...strip.children].indexOf(thumb));
 };
 viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();showPhoto(index+(e.key==='ArrowLeft'?-1:1));
  }
 };
 image.ontouchstart=e=>{origin=e.touches.length===1?e.touches[0]:null};
 image.ontouchend=e=>{
  if(!origin)return;
  const end=e.changedTouches[0],dx=end.clientX-origin.clientX;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-origin.clientY))showPhoto(index-Math.sign(dx));
  origin=null;
 };
 viewer.onclick=e=>{
  const r=viewer.getBoundingClientRect();
  if(e.target===viewer&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))viewer.close();
 };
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

(() => {
 const header=document.querySelector('.site-header');
 if(!header)return;
 const menu=header.querySelector('.menu-button');
 const resources=header.querySelectorAll('details');
 const close=()=>{
   resources.forEach(item=>item.open=false);
   if(menu.getAttribute('aria-expanded')==='true')menu.click();
 };
 document.addEventListener('click',event=>{
   if(!header.contains(event.target)||event.target.closest('a'))close();
   else if(!event.target.closest('details'))resources.forEach(item=>item.open=false);
 });
 document.addEventListener('focusin',event=>{
   if(!header.contains(event.target))close();
   else if(!event.target.closest('details'))resources.forEach(item=>item.open=false);
 });
 document.addEventListener('keydown',event=>{
   const open=header.querySelector('details[open]');
   if(event.key==='Escape'&&open){
     event.stopPropagation();
     open.open=false;
     open.querySelector('summary').focus();
   }
 },true);
 header.querySelectorAll('nav a').forEach(link=>{
   if(link.origin!==location.origin || link.hash)return;
   if(link.pathname===location.pathname)link.setAttribute('aria-current','page');
   else if((location.pathname.startsWith('/produits/') && link.pathname==='/catalogue/') ||
           (location.pathname.startsWith('/solutions/') && link.pathname==='/solutions/'))
     link.setAttribute('aria-current','location');
 });
 const gallery=document.querySelector('.bis-gallery');
 if(!gallery)return;
 const photos=document.querySelectorAll('.bis-photos img');
 let index=0;
 const film=document.querySelector('.bis-film');
 const toggle=gallery.querySelector('.bis-play');
 const screen=document.querySelector('#bis-screen');
 const feature=screen.querySelector('video');
 const watch=gallery.querySelector('.bis-watch');
 const conn=navigator.connection;
 const slowConn=Boolean(conn?.saveData)||['slow-2g','2g','3g'].includes(conn?.effectiveType);
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let enabled=!slowConn&&!reducedMotion, inView=false, filmReady=false;
 function showState(){
   toggle.setAttribute('aria-label',film.paused?'Lire la vidéo d’arrière-plan':'Mettre la vidéo en pause');
   toggle.classList.toggle('playing',!film.paused);
 }
 function syncFilm(){
   toggle.hidden=index!==0||!!film.error;
   film.hidden=index!==0;
   if(!enabled||!filmReady||screen.open||toggle.hidden||document.hidden||!inView){film.pause();showState();return}
   film.play().catch(()=>showState());
 }
 film.addEventListener('playing',()=>{film.classList.add('ready');showState()});
 film.addEventListener('pause',showState);
 film.addEventListener('error',()=>{film.classList.remove('ready');toggle.hidden=true});
 toggle.onclick=()=>{filmReady=true;enabled=film.paused;syncFilm()};
 document.addEventListener('visibilitychange',syncFilm);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncFilm()}).observe(film.parentElement);
 const startBackgroundFilm=()=>{
   const trigger=()=>{filmReady=true;syncFilm();};
   if('requestIdleCallback' in window)requestIdleCallback(trigger,{timeout:1500});
   else setTimeout(trigger,800);
 };
 if(document.readyState==='complete')startBackgroundFilm();
 else window.addEventListener('load',startBackgroundFilm,{once:true});
 watch.onclick=()=>{
   screen.showModal();
   syncFilm();
   if(!feature.hasAttribute('src'))feature.src=feature.dataset.src;
   feature.currentTime=0;
   feature.play().catch(()=>{ /* The native controls remain available. */ });
   if(feature.requestFullscreen && document.fullscreenEnabled){
     feature.requestFullscreen().catch(()=>{});
   }else if(feature.webkitEnterFullscreen){
     feature.addEventListener('loadedmetadata',()=>feature.webkitEnterFullscreen(),{once:true});
   }
 };
 screen.querySelector('button').onclick=()=>screen.close();
 screen.addEventListener('close',()=>{
   feature.pause();
   if(document.fullscreenElement===feature)document.exitFullscreen().catch(()=>{});
   syncFilm();
 });
 feature.addEventListener('ended',()=>screen.close());
 gallery.querySelectorAll('button:not(.bis-play,.bis-watch)').forEach((button,i)=>button.onclick=()=>{
   index=(index+(i?1:-1)+photos.length)%photos.length;
   const next=photos[index];
   if(next.dataset.slideSrc&&!next.hasAttribute('src')){
     if(next.dataset.slideSrcset)next.srcset=next.dataset.slideSrcset;
     next.src=next.dataset.slideSrc;
   }
   photos.forEach((photo,n)=>photo.hidden=n!==index);
   gallery.querySelector('span').textContent=photos[index].alt;
   syncFilm();
 });
})();
