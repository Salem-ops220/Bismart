import views from './product-views.json' with {type:'json'};

// Rank complementary functions inside the same application. A shared size
// is a tie-breaker, never evidence of mechanical compatibility.
function related(p, products){
 const pairs={
  picv:['motor','control','pressure'],static:['pressure','picv','valve'],pressure:['static','motor','control'],
  valve:['tube','static','distribution'],thermo:['motor','control','pressure'],motor:['picv','control','thermo'],
  control:['motor','station','thermo'],station:['distribution','control','tank','collector'],distribution:['station','control'],
  tube:['pose','station','control'],pose:['tube','control','station'],collector:['tank','station','control'],
  tank:['collector','station','control'],tbv:['static','butterfly'],butterfly:['static','pressure','picv']
 };
 const sizes=q=>q.variants.flatMap(v=>v.attributes?.DN||[]);
 const dn=new Set(sizes(p));
 const rank=q=>{
  const pos=pairs[p.equipment]?.indexOf(q.equipment)??-1;
  return (pos<0?0:30-pos*4)+(p.brand===q.brand?3:0)+(sizes(q).some(x=>dn.has(x))?2:0);
 };
 const pool=products.filter(q=>q.category===p.category&&p.id!==q.id).sort((a,b)=>rank(b)-rank(a));
 const distinct=pool.filter((q,i)=>pool.findIndex(x=>x.equipment===q.equipment)===i);
 return [...new Set([...distinct,...pool])].slice(0,4);
}
export function productPage({p,data,cats,esc,imgFile,icon,breadcrumb,productCard,cta}){
 const publisher=esc(p.provenance.publisher||'Bismart');
 const source=(s)=>s.type==='pdf'?`<a href="${esc(s.file)}#page=${s.page}" target="_blank" rel="noopener">PDF fabricant · p. ${s.page}</a>`:`<a href="${esc(s.url)}" target="_blank" rel="noopener">${publisher} · page produit</a>`;
 const titles={DN:'DN',PN:'PN',dimensions:'Dimensions',connections:'Raccordement',materials:'Matière',coil:'Longueur de couronne',description:'Désignation'};
 const value=(v,key)=>{
  if(key==='coil')return v.description.match(/longueur de la couronne\s+(\d+(?:[.,]\d+)?\s*m)\b/i)?.[1]||'';
  if(key==='description')return v.description;
  return (v.attributes?.[key]||[]).join(' / ');
 };
 const isValve=['picv','static','tbv','butterfly','thermo','valve','pressure'].includes(p.equipment);
 const candidates=p.equipment==='tube'?['dimensions','coil','connections']:isValve?['DN','dimensions','connections','PN','Débit max.']:['DN','PN','dimensions','connections','materials'];
 const columns=candidates.filter(key=>p.variants.some(v=>value(v,key))).slice(0,4);
 if(!columns.length||columns.length===1&&columns[0]==='materials')columns.splice(0,columns.length,'description');
 const material=p.variants.length>1 && value(p.variants[0],'materials');
 const sharedMaterial=material && p.variants.every(v=>value(v,'materials')===material)?material:'';
 const variants=p.variants.map(v=>{
  const review=v.status==='needs-review';
  const warning=v.issue || (review?'Référence à confirmer.':v.referenceStatus==='size-only'?'Code de commande à confirmer.':'');
  const specs=Object.entries(v.attributes||{}).filter(([key])=>!columns.includes(key)&&!(key==='materials'&&sharedMaterial));
  const details=`<details class="variant-disclosure"><summary>Détails et sources</summary><div>
   <p>${esc(v.description)}</p>
   ${specs.length?`<dl class="variant-specs">${specs.map(([key,values])=>`<div><dt>${esc(titles[key]||key)}</dt><dd>${esc(values.join(' / '))}</dd></div>`).join('')}</dl>`:''}
   <p class="reference-source">${[...new Set(v.sources.map(source))].join('<br>')}</p>
   ${v.pdfEvidence.length?`<p class="reference-source">Référence retrouvée dans le PDF · ${v.pdfEvidence.map(s=>`<a href="${esc(s.file)}#page=${s.page}" target="_blank" rel="noopener">p. ${s.page}${s.method==='ocr'?' (OCR à vérifier)':''}</a>`).join(' · ')}</p>`:''}</div></details>`;
  return `<tr data-reference="${esc(v.reference)}" data-attributes="${esc(JSON.stringify(v.attributes||{}))}"${review?' class="reference-review"':''}>
   <th scope="row"><code>${esc(v.reference)}</code>${warning?`<p class="reference-warning">${esc(warning)}</p>`:''}</th>
   ${columns.map(k=>`<td data-label="${esc(titles[k]||k)}">${esc(value(v,k)||'—')}</td>`).join('')}
   <td>${details}</td><td>${review?'<a class="text-link" href="/contact/">Demander confirmation</a>':`<button type="button" class="btn small variant-quote" data-add="${p.id}::${esc(v.reference)}">Ajouter au devis</button>`}</td></tr>`;
 }).join('');
 const selectable=p.variants.filter(v=>v.status!=='needs-review');
 const docs=p.documents.filter(d=>d.status==='family-matched');
 const drawings=docs.flatMap(d=>(views[d.file]||[]).map(v=>({...v,source:d.file})));
 const media=[
  ...(p.imageFile==='product-unavailable.svg'?[]:[{src:imgFile(p.imageFile),label:'Produit'}]),
  ...p.gallery.filter(g=>g.file!==imgFile(p.imageFile)).map((g,i)=>({src:g.file,label:'Vue '+(i+2)})),
  ...drawings.map(v=>({src:'/assets/selection/'+v.name+'.webp',thumb:'/assets/selection/'+v.name+'-sm.webp',label:v.name==='97815d87-3'?'Coupe':v.name==='97815d87-5'?'Dimensions':'Fiche p. '+v.page,source:v.source+'#page='+v.page}))
 ];
 const fields=[...new Set(['DN','PN','dimensions','materials','connections','Débit max.',...selectable.flatMap(v=>Object.keys(v.attributes||{}))])];
 const choices=key=>[...new Set(selectable.flatMap(v=>v.attributes?.[key]||[]))].sort((a,b)=>String(a).localeCompare(String(b),'fr',{numeric:true}));
 const summary=fields.filter(key=>choices(key).length).slice(0,3).map(key=>{
   const values=choices(key);
   return `<div><dt>${titles[key]||key}</dt><dd>${esc(values.slice(0,5).join(' · '))}${values.length>5?' …':''}</dd></div>`;
 }).join('');
 const filters=fields.filter(key=>choices(key).length>1).slice(0,6).map(key=>
   `<label>${titles[key]||key}<select data-spec="${key}"><option value="">Tout</option>${choices(key).map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>`
 ).join('');
 const overview=`
   <p class="product-meta">${esc(p.brand||'Bismart')} &nbsp; / &nbsp; ${cats[p.category].short}</p>
   <h1>${esc(p.name)}</h1>
   <p class="description">${esc(p.description.split(/(?<=\.)\s+/)[0])}</p>
   ${summary?`<dl class="tech-facts" aria-label="Valeurs selon la variante">${summary}</dl>`:''}
   <div class="tech-links">
     <a class="pick-sheet" href="/assets/selection/${p.id}.pdf" download>↓ Fiche de sélection PDF</a>
     ${selectable.length?`<a href="#references">${selectable.length} référence${selectable.length>1?'s':''}</a>`:'<span>Sur consultation</span>'}
     ${docs.length?`<a href="${esc(docs[0].file)}" target="_blank" rel="noopener">Fiche fabricant PDF ↗</a>`:''}
   </div>
   <div class="detail-actions">
     ${selectable.length?'<a class="btn" href="#references">Choisir une référence ↓</a>':''}
     <button type="button" class="compare-pick" data-compare="${p.id}">Comparer</button>
     <button type="button" class="family-quote" title="Ajouter la famille sans préciser la référence" data-add="${p.id}">Ajouter la gamme</button>
   </div>
   <div class="tech-help">Prix et disponibilité sur demande · <a href="/contact/?produit=${p.id}">Conseil technique</a> · <a href="https://wa.me/21692444736?text=${encodeURIComponent('Bonjour Bismart, je souhaite un conseil sur '+p.name)}" target="_blank" rel="noopener">WhatsApp</a></div>
   <details class="tech-info"><summary>Utilisation et caractéristiques</summary>
     <p>${esc(p.description)}</p>
     ${p.specs.map(s=>`<p>${esc(s)}</p>`).join('')}
     <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">Source · ${publisher} ↗</a>
   </details>`;

 return `<section class="product-detail"><div class="wrap">${breadcrumb([['Catalogue','/catalogue/'],[cats[p.category].name,`/catalogue/?categorie=${p.category}`],[p.name]])}<div class="product-detail-grid"><div class="product-visuals"><div class="detail-photo">${p.imageFile==='product-unavailable.svg'?`<img src="${imgFile(p.imageFile)}" alt="Visuel indisponible">`:`<button type="button" class="gallery-trigger product-image-preview" data-image="${imgFile(p.imageFile)}" data-title="${esc(p.name)}" aria-label="Agrandir l’image du produit"><span class="zoom-mark" aria-hidden="true">＋</span><span class="zoom-frame"><img src="${imgFile(p.imageFile)}" alt="${esc(p.name)}" width="600" height="500" fetchpriority="high"></span></button>`}</div>${media.length>1?`<div class="product-thumbnails" role="group" aria-label="Vues du produit">${media.map((g,i)=>`<button type="button" data-preview="${esc(g.src)}" data-source="${esc(g.source||'')}" aria-pressed="${i===0}"><img src="${esc(g.thumb||g.src)}" alt="" loading="lazy"><span>${esc(g.label)}</span></button>`).join('')}</div>`:''}<p class="product-image-caption">${p.imageFile==='product-unavailable.svg'?'Visuel produit à confirmer.':p.gallery[0]?.status==='manufacturer-verified'?(p.gallery[0].sourcePage.startsWith('/assets/')?'Visuel extrait de la fiche fabricant.':'Visuel publié par le fabricant.'):'Visuel publié sur la page Bismart. Les variantes peuvent différer.'}</p></div><div class="detail-copy">${overview}</div></div><nav class="product-section-nav" aria-label="Informations produit"><a href="#references">Références et caractéristiques</a><a href="#documents">Documentation</a><a href="#sources">Sources et vérifications</a><button class="open-basket" type="button" aria-haspopup="dialog">Mon devis <b data-basket-count>0</b></button></nav>
 <dialog class="product-basket" aria-labelledby="basket-title">
  <header><h2 id="basket-title">Mon devis</h2><button type="button" aria-label="Fermer le devis" data-close-basket>×</button></header>
  <div class="basket-items"></div>
  <footer><p data-basket-total aria-live="polite"></p><button type="button" data-quote-csv>Exporter en CSV</button><a href="/catalogue/">Ajouter des produits</a><a class="btn" href="/contact/#quote-form">Poursuivre ma demande →</a></footer>
 </dialog><section class="product-references" id="references"><div class="product-section-heading"><div><p class="product-meta">CHOISIR VOTRE VARIANTE</p><h2>Références et caractéristiques</h2></div>${p.variants.length?'<label>Filtrer les références<input type="search" id="variant-search" placeholder="Référence, diamètre, matière…"></label>':''}</div>${p.variants.length?`<div class="tech-filters">${filters}<button type="button" id="reset-specs">Réinitialiser</button></div>`:""}${sharedMaterial?`<p class="product-source-note">Matière · <strong>${esc(sharedMaterial)}</strong></p>`:''}${p.variants.length?`<p id="variant-status" role="status" aria-live="polite"></p><div class="variant-table-scroll"><table class="variant-table upgraded-variants comparison"><caption class="sr-only">Références, spécifications et sources de ${esc(p.name)}</caption><thead><tr><th scope="col">Référence</th>${columns.map(k=>`<th scope="col">${esc(titles[k]||k)}</th>`).join('')}<th scope="col">Documentation</th><th scope="col">Devis</th></tr></thead><tbody>${variants}</tbody></table></div>`:'<div class="product-unconfirmed"><h3>Identifions votre référence ensemble.</h3><p>La source fournie ne précise aucune référence commandable. Contactez notre équipe pour confirmer le modèle adapté.</p><a class="btn secondary" href="/contact/">Nous consulter</a></div>'}</section><section class="product-documents" id="documents"><p class="product-meta">CONSULTER LES FICHES FABRICANT</p><h2>Documentation technique</h2><div class="product-doc-grid">${p.documents.filter(d=>d.status==='family-matched').map(d=>`<a class="product-document-card" href="${esc(d.file)}" target="_blank" rel="noopener">${icon('file')}<span><strong>${esc(/\.pdf$/i.test(d.name)?p.name+' · Fiche fabricant':d.name)}</strong><small>PDF fabricant · ${d.pages} page${d.pages===1?'':'s'}</small></span><span>Ouvrir le PDF</span></a>`).join('')||'<p>Aucun PDF fabricant confirmé pour ce produit. Notre équipe peut vous renseigner.</p>'}</div>${p.resources?.length?`<details><summary>Autres documents du fabricant</summary><ul>${p.resources.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></li>`).join('')}</ul></details>`:''}</section><section class="product-provenance" id="sources"><details class="provenance-disclosure"><summary><strong>Sources, traçabilité et vérifications</strong><span>Import contrôlé le ${esc(p.provenance.checkedAt.slice(0,10))}${p.issues.length?` · ${p.issues.length} point${p.issues.length===1?'':'s'} à confirmer`:''}</span></summary><div class="provenance-body"><p><a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">Consulter la page source ${publisher}</a> · Import contrôlé le ${esc(p.provenance.checkedAt.slice(0,10))}</p><p>Une référence retrouvée dans un PDF confirme sa présence dans ce document. Cela ne valide pas automatiquement toutes ses caractéristiques. Les extraits OCR nécessitent une vérification visuelle.</p>${p.issues.length?`<details><summary>${p.issues.length} point${p.issues.length===1?'':'s'} à confirmer</summary><ul>${p.issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></details>`:''}<a class="text-link" href="/rapport-import/">Consulter le rapport d’import</a></div></details></section></div></section><section class="section light"><div class="wrap"><div class="section-heading"><h2>Produits complémentaires</h2><a class="text-link" href="/catalogue/?categorie=${p.category}">Toute la solution</a></div><p class="match-note">Sélection pour la même application. Faites confirmer les dimensions, les raccordements et la compatibilité par Bismart.</p><div class="catalogue-grid">${related(p,data.products).map(productCard).join('')}</div></div></section>${cta()}`;
}
