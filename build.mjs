import {optimizePage,compressIndexes,buildCssBundles} from './scripts/performance.mjs';
import { pageHero } from './page-hero.mjs';
import { createHash } from 'node:crypto';
import { writeCatalogueArtifacts } from './catalogue-artifacts.mjs';
import { productPage } from './product-page.mjs';
import { importReportPage } from './import-report-page.mjs';
import { cataloguePage } from './catalogue-page.mjs';
import { floorGuide } from './floor-guide.mjs';
import { assistantPage } from './assistant-page.mjs';
import { waIcon, tradeHome, technicalLibrary, aboutPage, solutionsHubPage, solutionHero, bismartTvPage, contactPage } from './trade-pages.mjs';
import fs from 'node:fs';
import path from 'node:path';
const data=JSON.parse(fs.readFileSync('data.json','utf8'));
const assetVersion=createHash('sha256').update(['dist/assets/home.css','dist/assets/identity.css','dist/assets/discovery.js','dist/assets/discovery.css','dist/assets/refresh.css','dist/assets/styles.css','dist/assets/app.js','dist/assets/trade.css','dist/assets/assistant.css','dist/assets/assistant.js','dist/assets/assistant-page.css','dist/assets/assistant-page.js','dist/assets/doc-search.js','dist/assets/catalogue.js','dist/assets/catalogue.css','dist/assets/catalogue-search.js','dist/assets/product-detail.js','dist/assets/product-detail.css','data.json','sources/documents.json','scripts/performance.mjs'].map(file=>fs.readFileSync(file)).join('')).digest('hex').slice(0,12);
const OUT='dist';
writeCatalogueArtifacts(data);
compressIndexes();
buildCssBundles(OUT);
const origin=(process.env.SITE_ORIGIN||'https://www.bismart.tn').replace(/\/$/,'');
const allowIndex=process.env.SITE_INDEXABLE!=='false';
const noIndexUrls=new Set(['/rapport-import/','/404.html']);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const imgFile=p=>String(p).startsWith('/')?p:'/assets/'+encodeURIComponent(path.basename(p));
const asset=s=>'/assets/'+s;
const icons={copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',heat:'<path d="M8 3v18M16 3v18M4 7h16M4 17h16M4 12h16"/>',check:'<path d="m5 12 4 4 10-10"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',sliders:'<path d="M4 6h7m4 0h5M4 18h3m4 0h9M7 15v6m4-18v6m4 3v6M4 12h9m4 0h3"/>',layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',phone:'<path d="m6 3 4 4-2 3c2 3 3 4 6 6l3-2 4 4c-1 3-3 4-6 3C8 18 3 13 2 6c0-2 2-3 4-3Z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',plus:'<path d="M12 4v16M4 12h16"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',chat:'<path d="M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4Z"/><path d="M8 9h8M8 13h5"/>',file:'<path d="M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8M8 16h8"/>',play:'<path d="m8 4 12 8-12 8V4Z"/>'};
const icon=(name)=>name==="whatsapp"?waIcon:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.heat}</svg>`;
const cats={surface:{name:'Surface chauffante',title:'Un confort discret. Une chaleur enveloppante.',short:'Surface chauffante',kicker:'Chauffage & rafraîchissement',desc:'Tubes, systèmes de pose et régulation pour vos installations de chauffage et de rafraîchissement de surface.',image:'Surface-chauffante1.jpg',icon:'layers'},chaufferie:{name:'Local chaufferie',title:'Le cœur d’une installation bien pensée.',short:'Local chaufferie',kicker:'Distribution & production',desc:'Stations de chauffage, blocs de répartition et accessoires pour organiser votre local technique.',image:'Local-chaufferie2.jpg',icon:'heat'},regulation:{name:'Équilibrage hydraulique',title:'La bonne température. Au bon endroit.',short:'Équilibrage hydraulique',kicker:'Maîtrise & précision',desc:'Robinets, moteurs et solutions d’équilibrage pour ajuster les circuits aux besoins de votre installation.',image:'vanne-equilibrage-mesure.webp',icon:'sliders'},solaire:{name:'Solaire thermique',title:'L’énergie solaire au service de votre projet.',short:'Solaire thermique',kicker:'Énergie & eau chaude',desc:'Parlons de vos besoins en solaire à circulation forcée et des équipements adaptés à votre projet.',image:'solaire-cosmosolar.webp',icon:'sun'}};
const routes=[];
const navigation = `<a href="/solutions/regulation/">Équilibrage hydraulique</a>
<a href="/solutions/">Solutions</a>
<a href="/catalogue/">Produits</a>
<details class="resource-nav">
 <summary>Ressources</summary>
 <div class="resource-list">
 <a href="/documentation/">Fiches techniques</a>
 <a href="/solutions/surface/#estimateur-plancher">Estimer un plancher chauffant</a>
 <a href="/assistant/">Assistant IA</a>
 <a href="/bismart-tv/">Bismart TV</a>
 </div>
</details>
<a href="/realisations/">Réalisations</a>
<a href="/a-propos/">À propos</a>`;
const headerLogo = `<svg class="brand-logo" viewBox="0 0 512 93" width="162" height="29.43" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="brand-top" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="55" y2="55">
      <stop stop-color="#f8cc23"/><stop offset="59%" stop-color="#f1941e"/><stop offset="100%" stop-color="#eb641a"/>
    </linearGradient>
    <linearGradient id="brand-bottom" gradientUnits="userSpaceOnUse" x1="37" y1="37" x2="78" y2="78">
      <stop stop-color="#ee631c"/><stop offset="20%" stop-color="#e94f1a"/><stop offset="46%" stop-color="#ef821c"/><stop offset="100%" stop-color="#f9ca23"/>
    </linearGradient>
    <clipPath id="brand-type"><path d="M127 0H194V29H220V0H512V93H127Z"/></clipPath>
  </defs>
  <path class="brand-upper" fill="url(#brand-top)" d="M31 0H70C79 0 82 10 76 16L35 60C30 64 22 63 17 60.5C6 55 0 45 0 32C0 14 13 0 31 0Z"/>
  <path class="brand-lower" fill="url(#brand-bottom)" d="M9 93C0 93-3 83 3 76L40 37C46 30 54 29.5 62 32C73 37 79.5 48 79.5 61C79.5 79 66 93 48 93Z"/>
  <g class="brand-word"><image href="/assets/logo-bismart.png" width="512" height="93" clip-path="url(#brand-type)"/></g>
  <circle class="brand-dot" cx="207.5" cy="17.5" r="8.3" fill="#1d272f"/>
</svg>`;
function header(active=''){return `<a class="skip" href="#main">Aller au contenu</a><div class="utility"><div class="wrap"><span class="utility-location">Solutions thermiques · Nouvelle Ariana, Tunisie</span><div class="utility-links"><a href="tel:+21671718323">+216 71 718 323</a><a href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20conseil%20technique." target="_blank" rel="noopener">WhatsApp</a><a href="mailto:commercial@bismart.tn">commercial@bismart.tn</a></div></div></div><header class="site-header"><div class="wrap nav-row"><a class="brand" href="/" aria-label="Bismart — Accueil">${headerLogo}</a><nav class="desktop-nav" aria-label="Navigation principale">${navigation}</nav><div class="nav-actions"><a class="nav-find" href="/catalogue/#catalogue-search" aria-label="Rechercher un produit">${icon("search")}</a><a class="btn" href="/contact/#quote-form"><span class="full-devis">Demander un devis</span><span class="short-devis">Devis</span><span class="quote-count" aria-label="Produits sélectionnés"></span></a><button class="menu-button" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button></div></div><nav class="mobile-nav" id="mobile-nav" aria-label="Navigation mobile">${navigation}<a href="/contact/">Contact &amp; devis</a><a href="tel:+21671718323">Appeler le +216 71 718 323</a><a href="https://wa.me/21692444736">WhatsApp</a></nav></header>`;}
function cta(){return `<section class="section global-cta-section"><div class="wrap"><div class="st-cta-card"><div class="st-cta-dots" aria-hidden="true"></div><svg class="st-cta-rings" viewBox="0 0 200 200" aria-hidden="true"><circle class="hydraulic-flow-slow-hot" cx="100" cy="100" fill="none" r="70" stroke="#e26921" stroke-width="3"/><circle class="hydraulic-flow-slow-cold" cx="100" cy="100" fill="none" r="86" stroke="#0088cc" stroke-width="2.5"/></svg><div class="st-cta-inner"><div class="st-cta-copy"><span class="st-cta-loc">${icon('pin')}<span>Showroom &amp; Conseil Technique · 32 Av. Habib Bourguiba, Nouvelle Ariana</span></span><h2>Votre projet commence ici.</h2><p>Une référence à vérifier, un circuit à dimensionner ou un devis rapide ? Échangez directement avec notre équipe par e-mail, téléphone ou WhatsApp.</p></div><div class="st-cta-btns"><a class="st-pill-btn solid" href="/contact/#quote-form"><span class="st-dash"></span><span>Demander un devis</span></a><a class="st-pill-btn whatsapp" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20conseil%20ou%20un%20devis%20pour%20mon%20projet." target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp direct</span></a><a class="st-pill-btn dark-outline" href="tel:+21671718323">${icon('phone')}<span>+216 71 718 323</span></a></div></div></div></div></section>`;}
const solutionCategories = { regulation: cats.regulation, ...cats };
function footer(url=''){const basketMarkup=url==='/contact/'?'':`<dialog class="product-basket" aria-labelledby="basket-title"><header><h2 id="basket-title">Mon devis</h2><button type="button" aria-label="Fermer le devis" data-close-basket>×</button></header><div class="basket-items"></div><footer><p data-basket-total aria-live="polite"></p><div class="basket-foot-tools"><button type="button" data-quote-print>Imprimer / PDF</button><button type="button" data-quote-csv>Export CSV</button><a href="/catalogue/">+ Catalogue</a></div><a class="btn" href="/contact/#quote-form">Poursuivre ma demande →</a></footer></dialog>`;return `<footer class="site-footer"><div class="wrap"><div class="footer-grid"><div class="footer-about"><a href="/" aria-label="Bismart — Accueil"><img class="footer-brand" src="/assets/logo-bismart-1-1.png" width="162" height="40" alt="Bismart" loading="lazy"></a><p class="footer-intro">Des solutions de chauffage, de rafraîchissement et de plomberie pensées pour votre confort.</p><div class="socials"><a href="https://www.facebook.com/Bismart-104582429306255" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/bismart.tn/" target="_blank" rel="noopener">Instagram</a><a href="https://www.youtube.com/@bismarttn" target="_blank" rel="noopener">YouTube</a></div></div><div><h3>Nos solutions</h3><ul class="footer-links">${Object.entries(solutionCategories).map(([id,c])=>`<li><a href="/solutions/${id}/">${c.short}</a></li>`).join('')}</ul></div><div><h3>Découvrir Bismart</h3><ul class="footer-links"><li><a href="/a-propos/">Notre expertise</a></li><li><a href="/catalogue/">Catalogue produits</a></li><li><a href="/documentation/">Documentation technique</a></li><li><a href="/assistant/">Assistant IA</a></li><li><a href="/realisations/">Réalisations</a></li><li><a href="/bismart-tv/">Bismart TV</a></li><li><a href="/contact/">Contact & devis</a></li></ul></div><div class="footer-contact"><h3>Restons en contact</h3><ul class="footer-links"><li><address><a href="https://www.google.com/maps/search/?api=1&query=36.849030,10.183219" target="_blank" rel="noopener">32 Av. Habib Bourguiba<br>Nouvelle Ariana 2080, Tunisie</a></address></li><li><a href="tel:+21671718323">+216 71 718 323</a> · <a href="tel:+21692444736">92 444 736</a></li><li><a href="mailto:commercial@bismart.tn">commercial@bismart.tn</a></li><li><a href="mailto:technique@bismart.tn">technique@bismart.tn</a></li></ul></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Bismart. Tous droits réservés.</span><span><a href="/confidentialite/">Confidentialité</a> · Confort. Fiabilité. Expertise.</span></div></div></footer><div class="mobile-call"><a class="btn secondary" href="tel:+21671718323">${icon('phone')}Appeler</a><a class="btn btn-whatsapp" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20conseil%20ou%20un%20devis." target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a><a class="btn" href="/contact/#quote-form">Devis<span class="quote-count"></span></a></div>${basketMarkup}<div class="toast" role="status" aria-live="polite"></div><dialog class="lightbox" aria-label="Photographie agrandie"><div class="lightbox-top"><span id="lightbox-title"></span><button class="close-lightbox" type="button">Fermer</button></div><img alt="" id="lightbox-image"></dialog>`;}
const orgId=origin+'/#organization';
const localBusinessSchema={'@type':'LocalBusiness','@id':orgId,name:'Bismart',url:origin+'/',logo:origin+'/assets/logo-bismart.png',image:origin+'/assets/showroom-bismart.jpg',telephone:'+21671718323',email:'commercial@bismart.tn',address:{'@type':'PostalAddress',streetAddress:'32 Avenue Habib Bourguiba',addressLocality:'Nouvelle Ariana',postalCode:'2080',addressCountry:'TN'},geo:{'@type':'GeoCoordinates',latitude:36.849030,longitude:10.183219},sameAs:['https://www.facebook.com/Bismart-104582429306255','https://www.instagram.com/bismart.tn/','https://www.youtube.com/@bismarttn']};
const websiteSchema={'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Bismart',inLanguage:'fr-TN',publisher:{'@id':orgId},potentialAction:{'@type':'SearchAction',target:origin+'/catalogue/?recherche={search_term_string}','query-input':'required name=search_term_string'}};
const breadcrumbLd=(items=[])=>({'@type':'BreadcrumbList',itemListElement:[{name:'Accueil',url:'/'},...items.map(([name,u])=>({name,url:u}))].map((it,i)=>({'@type':'ListItem',position:i+1,name:it.name,...(it.url?{item:origin+it.url}:{})}))});
const faqItems=[['Comment demander un devis ?','Sélectionnez les produits qui vous intéressent ou décrivez directement votre projet dans le formulaire. Vous pourrez préparer un récapitulatif et l’envoyer à notre équipe commerciale par WhatsApp, par e-mail ou en format imprimable / PDF.'],['Comment choisir les produits de mon installation ?','Indiquez le type de bâtiment, les surfaces concernées et le besoin recherché. Notre équipe technique pourra vous orienter. Les fiches fabricant disponibles dans le catalogue précisent les caractéristiques des équipements.'],['Où trouver les fiches techniques ?','Chaque page produit propose sa fiche technique lorsqu’elle est disponible dans notre documentation. Si vous avez besoin d’une référence ou d’un document complémentaire, contactez technique@bismart.tn.'],['À qui adresser une question technique ?','Écrivez à technique@bismart.tn ou appelez le +216 71 718 323. Pour les prix et devis, contactez commercial@bismart.tn.']];
const faqSchema={'@type':'FAQPage',mainEntity:faqItems.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
function pageCssLinks(url){const base=url==='/assistant/'?'base-assistant.min.css':'base.min.css';const layer=url==='/'?'layer-home.min.css':url==='/catalogue/'?'layer-catalogue.min.css':url.startsWith('/produits/')?'layer-product.min.css':'layer-core.min.css';return `<link rel="stylesheet" href="/assets/${base}?v=${assetVersion}"><link rel="stylesheet" href="/assets/${layer}?v=${assetVersion}">`;}
function renderPageHtml(url,title,description,body,active='',extraSchema=null,ogImage='/assets/showroom-bismart.jpg'){const full=origin+url;const og=ogImage.startsWith('http')?ogImage:origin+ogImage;const graph=[localBusinessSchema,...(Array.isArray(extraSchema)?extraSchema:extraSchema?[extraSchema]:[])];const ld={'@context':'https://schema.org','@graph':graph};const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | Bismart</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#101820"><meta name="asset-version" content="${assetVersion}"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${full}"><meta property="og:locale" content="fr_TN"><meta property="og:type" content="${url.startsWith('/produits/')?'product':'website'}"><meta property="og:title" content="${esc(title)} | Bismart"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${full}"><meta property="og:image" content="${og}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=2"><link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="preload" href="/assets/manrope-bold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/manrope-regular.woff2" as="font" type="font/woff2" crossorigin>${pageCssLinks(url)}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script><script>
try {
  if (!sessionStorage.getItem('bismart-logo-seen')) {
    sessionStorage.setItem('bismart-logo-seen','1');
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches)
      document.documentElement.classList.add('brand-enter');
  }
} catch {}
</script><script src="/assets/app.js?v=${assetVersion}" defer></script>${url==='/assistant/'?`<script src="/assets/assistant-page.js?v=${assetVersion}" defer></script>`:`<script src="/assets/assistant.js?v=${assetVersion}" defer></script>`}${url==='/catalogue/'?`<script src="/assets/catalogue.js?v=${assetVersion}" type="module"></script>`:''}${url.startsWith('/produits/')?`<script src="/assets/product-detail.js?v=${assetVersion}" type="module"></script>`:''}${(url==="/"||url==="/catalogue/"||url.startsWith("/produits/"))?`<script type="module" src="/assets/discovery.js?v=${assetVersion}"></script>`:""}</head><body${url==='/'?' class="home-page"':url==='/catalogue/'?' class="catalogue-page"':url==='/assistant/'?' class="assistant-page"':''}>${header(active)}<main id="main">${body}</main>${footer(url)}</body></html>`;return html.replace('noindex,nofollow',(allowIndex&&!noIndexUrls.has(url))?'index,follow':'noindex,nofollow');}
function write(url,title,description,body,active='',extraSchema=null,ogImage='/assets/showroom-bismart.jpg'){const dir=path.join(OUT,url);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),optimizePage(renderPageHtml(url,title,description,body,active,extraSchema,ogImage),url,assetVersion));routes.push({url,title});}
const breadcrumb=(items=[])=>`<nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a>${items.map(([name,url])=>`<span class="separator" aria-hidden="true">/</span>${url?`<a href="${url}">${esc(name)}</a>`:`<span aria-current="page">${esc(name)}</span>`}`).join('')}</nav>`;
const appPhotos={surface:'plancher-chantier.webp',chaufferie:'chaufferie-pompes.webp',regulation:'vanne-equilibrage-mesure.webp',solaire:'solaire-cosmosolar.webp'};
const solutionCards=()=>`<div class="hm-apps-grid">${Object.entries(cats).map(([id,c])=>{const count=data.products.filter(p=>p.category===id).length;return `<article class="hm-app-card"><a class="hm-app-media" href="/solutions/${id}/" aria-label="Découvrir ${c.short}"><img src="${asset(appPhotos[id]||c.image)}" alt="${esc(c.short)}" width="440" height="280" loading="lazy"><span class="hm-app-count">${count} famille${count>1?'s':''}</span></a><div class="hm-app-body"><span class="hm-app-kicker">${c.kicker}</span><h3><a href="/solutions/${id}/">${c.short}</a></h3><p>${c.desc}</p><div class="hm-app-links"><a class="text-link" href="/solutions/${id}/">Découvrir</a><a class="hm-app-cat" href="/catalogue/?categorie=${id}">Catalogue →</a></div></div></article>`;}).join('')}</div>`;
const galleryCard=(g,i)=>{const group=g.group||(i<2?'chantier':'salon');const label=group==='showroom'?'Showroom Nouvelle Ariana':group==='chantier'?'Chauffage de surface':'Rencontres professionnelles';return `<figure class="project-card" data-gallery-item="${group}"><button type="button" class="gallery-trigger" data-image="${imgFile(g.imagePath)}" data-title="${esc(g.title)}" aria-label="Agrandir : ${esc(g.title)}"><img src="${imgFile(g.imagePath)}" alt="${esc(g.description)}" width="600" height="450" loading="lazy"></button><figcaption><h3>${esc(g.title)}</h3><p>${label}</p></figcaption></figure>`;};
const partners=()=>`<section class="partner-strip" aria-label="Nos partenaires"><div class="wrap partner-row"><p class="partner-label">Nos partenaires</p>${data.partners.map(p=>`<img class="partner-logo" src="${imgFile(p.imagePath)}" alt="${esc(p.name)}" loading="lazy" width="160" height="36">`).join('')}</div></section>`;
const approach=()=>`<section class="section approach" id="expertise"><div class="wrap approach-grid"><div><div class="eyebrow">L’expertise Bismart</div><h2>Bien plus qu’un produit.<br>Une solution complète.</h2><p class="approach-intro">Chaque installation a ses contraintes. Nous mettons notre maîtrise technique à votre disposition pour vous accompagner dans les différentes phases de votre projet.</p><div class="process"><div class="process-item">${icon('chat')}<div><h3>Comprendre votre besoin</h3><p>Usage, bâtiment, confort souhaité : votre projet est le point de départ.</p></div></div><div class="process-item">${icon('layers')}<div><h3>Définir une solution cohérente</h3><p>Associer les bons équipements et les bons composants.</p></div></div><div class="process-item">${icon('sliders')}<div><h3>Vous accompagner techniquement</h3><p>Des échanges concrets pour avancer dans votre installation.</p></div></div></div><a class="st-pill-btn ghost" href="/contact/"><span class="st-dash"></span><span>Parler à notre équipe</span></a></div><div class="approach-visual"><img src="/assets/plancher-chantier.webp" alt="Pose de tubes de chauffage sur une dalle à plots" width="800" height="600" loading="lazy"><div class="approach-caption"><strong>Le confort se prépare dans les détails.</strong><span>Des composants sélectionnés pour une installation cohérente.</span></div></div></div></section>`;
const faq=()=>`<section class="section light"><div class="wrap faq-grid"><div><div class="eyebrow">Vos questions</div><h2>Avançons avec<br>les bonnes réponses.</h2><p class="lead">Notre équipe vous aide à préciser vos besoins et à choisir les équipements adaptés.</p></div><div class="faq-list"><details><summary>Comment demander un devis ?</summary><p>Sélectionnez les produits qui vous intéressent ou décrivez directement votre projet dans le formulaire. Vous pourrez préparer un e-mail récapitulatif à adresser à notre équipe commerciale, puis l’envoyer depuis votre messagerie.</p></details><details><summary>Comment choisir les produits de mon installation ?</summary><p>Indiquez le type de bâtiment, les surfaces concernées et le besoin recherché. Notre équipe technique pourra vous orienter. Les fiches fabricant disponibles dans le catalogue précisent les caractéristiques des équipements.</p></details><details><summary>Où trouver les fiches techniques ?</summary><p>Chaque page produit propose sa fiche technique lorsqu’elle est disponible dans notre documentation. Si vous avez besoin d’une référence ou d’un document complémentaire, contactez technique@bismart.tn.</p></details><details><summary>À qui adresser une question technique ?</summary><p>Écrivez à <a class="text-link" href="mailto:technique@bismart.tn">technique@bismart.tn</a> ou appelez le <a href="tel:+21671718323">+216 71 718 323</a>. Pour les prix et devis, contactez commercial@bismart.tn.</p></details></div></div></section>`;
write('/', 'Équilibrage hydraulique et chauffage en Tunisie',
  'Bismart accompagne les professionnels du chauffage en Tunisie. Découvrez les vannes de régulation, les solutions d’équilibrage et les stations de chauffage.',
  tradeHome({ cats, products: data.products, card: productCard, icon, partners, cta }), '', [websiteSchema]);
const verifiedFiles = new Map(JSON.parse(fs.readFileSync('document-check.json', 'utf8')).map(f => [f.path, f.bytes]));
for (const p of data.products) {
  for (const d of (p.documents || []).filter(x => x.status === 'family-matched')) {
    if (!verifiedFiles.has(d.file)) {
      const fullPath = path.join(OUT, d.file);
      if (fs.existsSync(fullPath)) verifiedFiles.set(d.file, fs.statSync(fullPath).size);
    }
  }
}
write('/documentation/', 'Documentation technique',
  'Consultez et téléchargez les fiches techniques et catalogues PDF Bismart par marque, application, diamètre ou référence fabricant.',
  technicalLibrary({ products: data.products, cats, escape: esc, files: verifiedFiles, breadcrumb, icon, cta }) +
  `<script src="/assets/doc-search.js?v=${assetVersion}" defer></script>`, 'docs', [breadcrumbLd([['Documentation', '/documentation/']])]);
write('/solutions/','Nos solutions thermiques','Équilibrage hydraulique, chauffage de surface, local chaufferie et solaire thermique : explorez les solutions Bismart.',solutionsHubPage({ cats: solutionCategories, products: data.products, breadcrumb, icon, approach, cta }),'solutions',[breadcrumbLd([['Nos solutions','/solutions/']])]);
for(const [id,c] of Object.entries(cats)){
 const products=data.products.filter(p=>p.category===id);
 if (id === 'surface') {
   const surfaceHero = solutionHero({ id, category: c, products, breadcrumb, icon, extraCta: '<a class="st-pill-btn ghost" href="#estimateur-plancher"><span class="st-dash"></span><span>Estimateur m²</span></a>' });
   write('/solutions/surface/', 'Plancher chauffant', 'Estimez votre projet de plancher chauffant, et choisissez vos références.', floorGuide({ hero: surfaceHero, icon, featuredCards: products.slice(0, 4).map(productCard).join(''), cta }), 'solutions', [breadcrumbLd([['Nos solutions','/solutions/'],[c.short,'/solutions/surface/']])], '/assets/plancher-chantier.webp');
   continue;
 }
 const subHero = solutionHero({ id, category: c, products, breadcrumb, icon, extraCta: id==='solaire' ? '<a class="st-pill-btn ghost" href="/contact/?besoin=solaire"><span class="st-dash"></span><span>Étudier mon projet</span></a>' : '' });
 write(`/solutions/${id}/`,c.name,`${c.desc} Découvrez les équipements Bismart et demandez un conseil technique.`,`${subHero}<section class="section"><div class="wrap solar-grid sol-overview-grid"><img class="sol-overview-img" src="${asset(id==='regulation'?'pettinaroli-gamme-vannes.webp':appPhotos[id]||c.image)}" alt="${esc(c.name)}" width="700" height="500"><div><span class="st-eyebrow">${c.kicker}</span><h2>${id==='solaire'?'Construisons votre solution solaire.':id==='regulation'?'Maîtrisez le réglage des débits, pression et température.':'Les bons composants, dans le bon ensemble.'}</h2><span class="st-bar" aria-hidden="true"></span><p>${id==='solaire'?'Vous envisagez un système solaire à circulation forcée ? Décrivez votre besoin, le bâtiment concerné et votre installation existante. Notre équipe vous aidera à préciser les capteurs, ballons Cordivari et stations adaptés.':c.desc+' Retrouvez les références, diamètres DN/PN et fiches fabricant vérifiées dans notre catalogue.'}</p>${id==='solaire'?'<ul class="st-checks"><li><span class="chk hot">✓</span><span>Précisez le type de bâtiment et son usage (résidentiel, collectif, hôtel)</span></li><li><span class="chk hot">✓</span><span>Décrivez vos besoins en eau chaude sanitaire et volume ballon</span></li><li><span class="chk cold">✓</span><span>Indiquez les équipements ou chaudières déjà installés</span></li></ul>':`<ul class="st-checks"><li><span class="chk hot">✓</span><span>${products.length} familles d’équipements disponibles avec filtres DN / PN</span></li><li><span class="chk cold">✓</span><span>Fiches techniques PDF fabricant consultables et téléchargeables</span></li></ul>`}<div class="floor-actions"><a class="st-pill-btn solid" href="${id==='solaire'?'/contact/?besoin=solaire':`/catalogue/?categorie=${id}`}"><span class="st-dash"></span><span>${id==='solaire'?'Étudier mon projet solaire':'Explorer le catalogue'}</span></a><a class="st-pill-btn whatsapp" href="https://wa.me/21692444736?text=${encodeURIComponent(`Bonjour Bismart, je souhaite un conseil technique pour : ${c.name}.`)}" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a></div></div></div></section><section class="section light"><div class="wrap"><div class="section-heading"><div><span class="st-eyebrow">Équipements vérifiés</span><h2>Dans cette solution</h2><span class="st-bar" aria-hidden="true"></span></div><a class="text-link" href="/catalogue/?categorie=${id}">Voir toute la sélection (${products.length})</a></div><div class="catalogue-grid featured-products featured-four">${products.slice(0,4).map(productCard).join('')}</div></div></section>${cta()}`,'solutions',[breadcrumbLd([['Nos solutions','/solutions/'],[c.short,`/solutions/${id}/`]])],'/assets/'+c.image);
}
function productCard(p){const valid=p.variants.filter(v=>v.status!=='needs-review');const dns=[...new Set(valid.flatMap(v=>v.attributes?.DN||[]))].sort((a,b)=>Number(a)-Number(b));const pns=[...new Set(valid.flatMap(v=>v.attributes?.PN||[]))].sort((a,b)=>Number(a)-Number(b));const specs=[];if(dns.length>1)specs.push(`DN ${dns[0]}–${dns[dns.length-1]}`);else if(dns.length===1)specs.push(`DN ${dns[0]}`);if(pns.length)specs.push(`PN ${pns.join('/')}`);specs.push(valid.length?`${valid.length} réf.`:'Sur consultation');return `<article class="product-card studio-card" data-category="${p.category}" data-search="${esc([p.name,p.description,p.brand,...p.variants.map(v=>v.reference)].join(' '))}"><a href="/produits/${p.id}/" class="product-image" aria-label="Voir ${esc(p.name)}">${p.brand?`<span class="pc-brand">${esc(p.brand)}</span>`:''}${p.datasheet?'<span class="pc-pdf">PDF</span>':''}<img src="${imgFile(p.imageFile)}" alt="${esc(p.name)}" width="320" height="250" loading="lazy" decoding="async"></a><div class="product-info"><p class="product-meta">${cats[p.category].short}</p><h3><a href="/produits/${p.id}/">${esc(p.name)}</a></h3><p class="product-description">${esc(p.summary||p.description)}</p><div class="pc-specs" aria-label="Caractéristiques clés">${specs.map(s=>`<span>${esc(s)}</span>`).join('')}</div><div class="product-actions"><a class="pc-link" href="/produits/${p.id}/">Voir la fiche <span aria-hidden="true">→</span></a><div class="pc-btns">${p.datasheet?`<a class="pc-pdf-btn" href="${esc(p.datasheet)}" target="_blank" rel="noopener" aria-label="Fiche PDF fabricant : ${esc(p.name)}" title="Fiche PDF fabricant">${icon('file')}</a>`:''}<button class="add-product pc-quote-btn" type="button" data-add="${p.id}" aria-pressed="false" aria-label="Ajouter ${esc(p.name)} à ma demande">${icon('plus')}<span>Devis</span></button></div></div></div></article>`;}
write('/catalogue/','Catalogue technique','Trouvez votre référence Bismart, filtrez par marque, univers, diamètre et pression, puis préparez votre devis.',cataloguePage({data,cats,esc,imgFile,icon,breadcrumb}),'catalogue',[breadcrumbLd([['Produits','/catalogue/']])]);
for(const p of data.products){
 const validVars=p.variants.filter(v=>v.status!=='needs-review');
 const refs=validVars.map(v=>v.reference).filter(Boolean);
 const dns=[...new Set(validVars.flatMap(v=>v.attributes?.DN||[]))].sort((a,b)=>Number(a)-Number(b));
 const pns=[...new Set(validVars.flatMap(v=>v.attributes?.PN||[]))].sort((a,b)=>Number(a)-Number(b));
 const props=[];
 if(dns.length)props.push({'@type':'PropertyValue',name:'DN',value:dns.join(', ')});
 if(pns.length)props.push({'@type':'PropertyValue',name:'PN',value:pns.join(', ')});
 if(refs.length)props.push({'@type':'PropertyValue',name:'Références fabricant',value:refs.slice(0,25).join(', ')});
 const specific={'@type':'Product',name:p.name,description:p.description,image:origin+imgFile(p.imageFile),url:origin+`/produits/${p.id}/`,category:cats[p.category]?.name||p.category,sku:refs[0]||p.id,...(refs[0]?{mpn:refs[0]}:{}),...(p.brand?{brand:{'@type':'Brand',name:p.brand}}:{}),...(props.length?{additionalProperty:props}:{})};
 const prodOg=p.imageFile&&!p.imageFile.includes('unavailable')&&!p.imageFile.endsWith('.svg')?imgFile(p.imageFile):'/assets/showroom-bismart.jpg';
 const bc=breadcrumbLd([['Catalogue','/catalogue/'],[cats[p.category].name,`/catalogue/?categorie=${p.category}`],[p.name,`/produits/${p.id}/`]]);
 write(`/produits/${p.id}/`,p.name,p.summary||p.description,productPage({p,data,cats,esc,imgFile,icon,breadcrumb,productCard,cta}),'catalogue',[specific,bc],prodOg);
}
write('/rapport-import/','Rapport d’import du catalogue','État des sources, références, images et documents du catalogue Bismart.',importReportPage({report:JSON.parse(fs.readFileSync('import-report.json','utf8')),esc,breadcrumb}),'catalogue',[breadcrumbLd([['Catalogue','/catalogue/'],['Rapport d’import','/rapport-import/']])]);
const albums = [
  { id:'regulation', category:'installations', title:'Régulation hydraulique', description:'Stations de distribution, circulateurs et collecteurs.', captions:["Distribution des circuits et départs isolés","Stations de circulation sur collecteur","Raccordement des modules hydrauliques","Ensemble de distribution en cours de montage","Détail des thermomètres de départ et de retour","Alignement des modules de circulation","Répartition des circuits de chauffage"] },
  { id:'chaufferie', category:'installations', title:'Locaux de chaufferie', description:'Du réseau de tuyauterie aux chaudières murales.', captions:["Réseau de distribution en chaufferie","Cheminement des conduites au plafond","Chaudières murales et groupes de circulation","Vue d’ensemble du local technique","Raccordement sous les chaudières","Détail du raccordement des chaudières"] },
  { id:'mesures', category:'terrain', title:'Mesures sur site', description:'Contrôles en chaufferie et relevés sur les réseaux extérieurs.', captions:["Intervention au niveau des circulateurs","Prise de mesures sur le réseau extérieur","Contrôle des valeurs sur l’appareil de mesure","Lecture des données sur ordinateur","Échange technique en chaufferie","Inspection du réseau de distribution"] },
  { id:'plancher', category:'installations', title:'Plancher chauffant', description:'Pose des dalles à plots et passage des tubes avant la chape.', captions:["Préparation du plancher le long des baies","Parcours des tubes sur les dalles à plots"] },
  { id:'bancs', category:'rencontres', title:'Démonstrations techniques', description:'Bancs de démonstration et composants hydrauliques.', captions:["Présentation d’un circuit hydraulique sur banc","Panneau de démonstration Oventrop"] },
  { id:'visites', category:'terrain', title:'Service après-vente', description:'Équipes sur le terrain et échanges avec les intervenants.', captions:["Réunion de chantier devant le bâtiment","Arrivée sur le site avec le matériel","Accès au bâtiment","Échange entre les intervenants","Point d’équipe sur le parvis","Discussion avant la visite","Visite intérieure du bâtiment"] }
].map(({captions,...album})=>({...album,photos:captions.map((caption,i)=>({title:caption,imagePath:'/assets/realisations/'+album.id+'-'+(i+1)+'.webp'}))}));
// The hydraulic regulation photos belong to the boiler room album.
const [regulationAlbum]=albums.splice(albums.findIndex(a=>a.id==='regulation'),1);
const boilerAlbum=albums.find(a=>a.id==='chaufferie');
boilerAlbum.photos.push(...regulationAlbum.photos);
boilerAlbum.description='Tuyauterie, chaudières murales et stations de régulation.';
albums.find(a=>a.id==='plancher').photos.push(...data.gallery.slice(0,2));
albums.push(
  {id:'showroom',category:'rencontres',title:'Showroom de Nouvelle Ariana',description:'Notre espace de présentation au 32 avenue Habib Bourguiba.',photos:[{imagePath:'/assets/showroom-bismart.webp',title:'Façade du showroom Bismart à Nouvelle Ariana'}]},
  {id:'salon',category:'rencontres',title:'Salons professionnels',description:'Rencontres et présentations sur le stand Bismart.',photos:data.gallery.slice(2)}
);
function albumCard({category,title,description,photos},i){
 const cover=photos[0];
 const count=photos.length+' photo'+(photos.length>1?'s':'');
 return `<article class="site-album" data-gallery-item="${category}">
  <button class="album-open" type="button" aria-haspopup="dialog" aria-label="Voir ${esc(title)} · ${count}">
   <span class="album-cover"><img src="${imgFile(cover.imagePath)}" alt="${esc(cover.title)}" loading="${i<2?'eager':'lazy'}">
    <span class="album-count"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v13q0 1 1 1h13M6 15l5-5 4 4 2-2 4 4"/></svg>${count}</span>
   </span><span class="album-title">${esc(title)}</span>
  </button>
  <p>${esc(description)}</p>
  <template>${photos.map(p=>`<button type="button" data-src="${imgFile(p.imagePath)}" aria-label="${esc(p.title)}"><img loading="lazy" alt="" src="${imgFile(p.imagePath)}"></button>`).join('')}</template>
 </article>`;
}
write('/realisations/','Réalisations et rencontres professionnelles','Équilibrage hydraulique, chaufferies, plancher chauffant et visites de chantier en images.',
 `${pageHero('realisations',breadcrumb([['Réalisations']]),'Nos réalisations<br><span>en images.</span>','Équilibrage hydraulique, chaufferies et planchers chauffants, du montage aux mesures sur site.',`<div class="field-count">${albums.length} albums <span aria-hidden="true"></span> ${albums.reduce((sum,a)=>sum+a.photos.length,0)} photos</div>`)}
 <section class="album-section" data-gallery-filter aria-label="Albums photos"><div class="wrap">
  <div class="realisations-bar"><div class="album-tabs" role="group" aria-label="Filtrer les albums">
   ${Object.entries({all:'Tout',installations:'Installations',terrain:'Sur le terrain',rencontres:'Showroom et salons'}).map(([key,label])=>`<button type="button" data-gal-tab="${key}" aria-pressed="${key==='all'}">${label}</button>`).join('')}
  </div><a class="text-link" href="/bismart-tv/">Voir Bismart TV ↗</a></div>
  <div class="album-grid">${albums.map(albumCard).join('')}</div>
  <dialog class="album-view" aria-labelledby="album-heading">
   <header><strong id="album-heading"></strong><button type="button" data-close-album aria-label="Fermer">×</button></header>
   <div class="album-stage"><img alt=""><button type="button" data-step="-1" aria-label="Photo précédente">‹</button><button type="button" data-step="1" aria-label="Photo suivante">›</button></div>
   <div class="album-info" aria-live="polite"><span></span><b></b></div>
   <div class="album-strip" role="group" aria-label="Choisir une photo"></div>
  </dialog>
 </div></section>${cta()}`,'realisations',[breadcrumbLd([['Réalisations','/realisations/']])]);
write('/a-propos/','À propos de Bismart','Bismart propose des solutions complètes, optimisées pour tous les secteurs et types de chauffage grâce à des gammes de produits performantes et fiables.',aboutPage({ cats, icon, breadcrumb, products: data.products }),'about',[breadcrumbLd([['À propos','/a-propos/']])],'/assets/showroom-bismart.jpg');
write('/bismart-tv/','Bismart TV — Témoignages et chantiers en vidéo','Découvrez Bismart TV : témoignages de promoteurs immobiliers et d’architectes en Tunisie, et installations de chauffage par le sol en vidéo.',bismartTvPage({ icon, breadcrumb, cta }),'tv',[breadcrumbLd([['Réalisations','/realisations/'],['Bismart TV','/bismart-tv/']])]);
write('/contact/','Contact et demande de devis','Contactez Bismart à Nouvelle Ariana (32 Av. Habib Bourguiba). Préparez votre demande de devis avec quantités et envoyez-la sur WhatsApp ou par e-mail.',contactPage({ icon, breadcrumb, faq }),'contact',[breadcrumbLd([['Contact & devis','/contact/']]),faqSchema],'/assets/showroom-bismart.jpg');
write('/assistant/','Assistant technique IA','Posez vos questions techniques à l’assistant IA Bismart : références Oventrop, Pettinaroli, Cordivari, diamètres DN/PN et devis rapide.',assistantPage({ data, icon }),'assistant',[breadcrumbLd([['Assistant IA','/assistant/']])]);
write('/confidentialite/','Confidentialité','Informations sur les données utilisées dans la sélection de produits, l’assistant technique et les demandes de devis Bismart.',`${pageHero('confidentialite',breadcrumb([['Confidentialité']]),'Vos données<br><span>personnelles.</span>','Comment vos sélections de produits, vos questions techniques et vos demandes de devis sont traitées.')}<section class="section"><div class="wrap editorial"><h2>Votre sélection de produits</h2><p>Les références ajoutées à votre demande et leurs quantités sont enregistrées dans le stockage local de votre navigateur (<code>localStorage</code>), sur cet appareil. Elles servent uniquement à préparer votre sélection. Vous pouvez les retirer depuis le tiroir « Mon devis », depuis la page Contact ou en effaçant les données du site dans votre navigateur.</p><h2>Le formulaire de demande de devis</h2><p>Lorsque vous cliquez sur « Envoyer la demande », les informations saisies (coordonnées, produits sélectionnés et description du projet) sont transmises au serveur du site (<code>/api/quote</code>) afin d’être envoyées par e-mail à notre équipe commerciale (<a class="text-link" href="mailto:commercial@bismart.tn">commercial@bismart.tn</a>) et conservées dans un journal technique de secours sur notre hébergement OVHcloud. Votre adresse IP est traitée temporairement pour prévenir les envois automatisés (5 demandes par tranche de 15 minutes). Vous pouvez aussi choisir de préparer un brouillon e-mail, WhatsApp, PDF ou CSV sans envoi serveur.</p><h2>Assistant technique IA</h2><p>Lorsque vous posez une question dans l’assistant technique (<a class="text-link" href="/assistant/">/assistant/</a> ou fenêtre d’aide), le contenu de votre conversation (jusqu’aux 10 derniers messages) est transmis au serveur du site (<code>/api/chat</code>) pour rechercher les fiches catalogue pertinentes et, lorsqu’un modèle IA est activé, envoyé au fournisseur d’IA configuré (Groq, Google Gemini ou OpenAI) afin de rédiger la réponse technique. Votre adresse IP est traitée temporairement pour limiter les abus (20 requêtes par tranche de 10 minutes). L’historique de vos échanges est conservé localement dans votre navigateur (<code>sessionStorage</code> / <code>localStorage</code>) et peut être effacé à tout moment.</p><h2>Contenus et services tiers</h2><p>Les fiches techniques PDF sont hébergées et consultables directement sur ce site. Les vidéos Bismart TV (<code>youtube-nocookie.com</code>) et la carte interactive Google Maps ne sont chargées qu’après votre clic explicite. Les liens vers WhatsApp, YouTube, les réseaux sociaux et Google Maps ouvrent ces services uniquement lorsque vous les choisissez. Aucun traceur publicitaire n’est installé sur ce site.</p><h2>Contacter Bismart</h2><p>Pour toute question relative à vos données ou à une demande adressée à Bismart (32 Avenue Habib Bourguiba, Nouvelle Ariana 2080, Tunisie), écrivez à <a class="text-link" href="mailto:commercial@bismart.tn">commercial@bismart.tn</a> ou appelez le <a href="tel:+21671718323">+216 71 718 323</a>.</p></div></section>`,'',[breadcrumbLd([['Confidentialité','/confidentialite/']])]);
fs.writeFileSync(path.join(OUT,'assets','catalogue.json'),JSON.stringify(data.products.flatMap(p=>[{id:p.id,name:p.name,brand:p.brand||'',reference:'',category:p.category,url:`/produits/${p.id}/`},...p.variants.filter(v=>v.status!=='needs-review').map(v=>({id:p.id+'::'+v.reference,name:p.name+' — Réf. '+v.reference,brand:p.brand||'',reference:v.reference,category:p.category,url:`/produits/${p.id}/?reference=${encodeURIComponent(v.reference)}#references`}))])));
fs.writeFileSync(path.join(OUT,'assets','favicon.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="8" y1="6" x2="48" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f9c924"/><stop offset="1" stop-color="#e64618"/></linearGradient></defs><g transform="translate(8.6 1.8)"><path fill="url(#g)" opacity=".85" d="M31.2 0.2H69.8A8.8 8.8 0 0 1 76.21 15.02L37.88 55.85C34.05 59.93 30.5 61.8 24.2 61.8C10.94 61.8 0.2 48.1 0.2 31.2C0.2 14.08 14.08 0.2 31.2 0.2Z"/><path fill="url(#g)" opacity=".85" transform="rotate(180 39.4 46.2)" d="M31.2 0.2H69.8A8.8 8.8 0 0 1 76.21 15.02L37.88 55.85C34.05 59.93 30.5 61.8 24.2 61.8C10.94 61.8 0.2 48.1 0.2 31.2C0.2 14.08 14.08 0.2 31.2 0.2Z"/></g></svg>');
fs.writeFileSync(path.join(OUT,'robots.txt'),allowIndex?`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /rapport-import/\nSitemap: ${origin}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n# Private redesign preview. Enable indexing only after production cutover.\n');
const sitemapRoutes=routes.filter(r=>!noIndexUrls.has(r.url));
fs.writeFileSync(path.join(OUT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapRoutes.map(r=>`<url><loc>${origin}${r.url}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync('routes.json',JSON.stringify(routes,null,2));
const rawAliases=[['/schemas-interactifs/','/solutions/'],['/surface-chauffante/','/solutions/surface/'],['/local-chaufferie/','/solutions/chaufferie/'],['/regulation-et-equilibrage/','/solutions/regulation/'],['/solaire-forcee/','/solutions/solaire/'],['/tv/','/bismart-tv/'],...data.products.filter(p=>new URL(p.sourceUrl).hostname==='www.bismart.tn').map(p=>[new URL(p.sourceUrl).pathname,`/produits/${p.id}/`])];
const seenAlias=new Set();
const aliases=[];
for(const [from,to] of rawAliases){if(seenAlias.has(from))continue;seenAlias.add(from);aliases.push([from,to]);}
for(const [from,to] of aliases){const dir=path.join(OUT,from);fs.mkdirSync(dir,{recursive:true});fs.copyFileSync(path.join(OUT,to,'index.html'),path.join(dir,'index.html'));}
for(const phpApi of ['chat.php','quote.php']){if(fs.existsSync(path.join('api',phpApi))){fs.mkdirSync(path.join(OUT,'api'),{recursive:true});fs.copyFileSync(path.join('api',phpApi),path.join(OUT,'api',phpApi));}}
fs.writeFileSync(path.join(OUT,'_redirects'),aliases.map(([from,to])=>`${from} ${to} 301`).join('\n')+'\n');
fs.writeFileSync(path.join(OUT,'_headers'),`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/assets/fast/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
fs.writeFileSync('redirects.json',JSON.stringify(aliases.map(([from,to])=>({from,to,status:301})),null,2));
const canonicalHost=new URL(origin).hostname;
const escapedHost=canonicalHost.replace(/\./g,'\\.');
const apexHost=canonicalHost.replace(/^www\./,'');
const escapedApex=apexHost.replace(/\./g,'\\.');
const htaccessRedirectRules=aliases.map(([from,to])=>{const slug=from.replace(/^\/|\/$/g,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return `  RewriteRule ^${slug}/?$ ${to} [R=301,L]`;});
const htaccess=[
  'DirectoryIndex index.html',
  'ErrorDocument 404 /404.html',
  '',
  '<IfModule mod_autoindex.c>',
  '  IndexIgnore *',
  '</IfModule>',
  '',
  '<IfModule mod_mime.c>',
  '  AddType application/javascript .mjs',
  '  AddType application/manifest+json .webmanifest',
  '  AddType image/webp .webp',
  '  AddType font/woff2 .woff2',
  '  AddType application/octet-stream .bin',
  '</IfModule>',
  '',
  '<IfModule mod_rewrite.c>',
  '  RewriteEngine On',
  '',
  '  # Mark HTTPS requests (OVHcloud reverse-proxy safe)',
  '  RewriteCond %{HTTPS} =on [OR]',
  '  RewriteCond %{HTTP:X-Forwarded-Proto} =https [NC]',
  '  RewriteRule ^ - [E=IS_HTTPS:1]',
  '',
  `  # Force HTTPS on ${apexHost} / ${canonicalHost} without affecting staging subdomains`,
  '  RewriteCond %{HTTPS} !=on',
  '  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]',
  `  RewriteCond %{HTTP_HOST} ^(www\\.)?${escapedApex}$ [NC]`,
  `  RewriteRule ^ ${origin}%{REQUEST_URI} [R=301,L,NE]`,
  '',
  ...(canonicalHost.startsWith('www.')?[
    `  # Canonicalize apex ${apexHost} -> ${canonicalHost}`,
    `  RewriteCond %{HTTP_HOST} ^${escapedApex}$ [NC]`,
    `  RewriteRule ^ ${origin}%{REQUEST_URI} [R=301,L,NE]`,
    ''
  ]:[]),
  '  # Block dotfiles (.env, .bismart.env, .git, etc.) except .well-known',
  '  RewriteRule (^|/)\\.(?!well-known/) - [F,L]',
  '',
  '  # Route AI assistant & quote submission APIs to PHP handlers on OVH shared hosting',
  '  RewriteRule ^api/chat/?$ api/chat.php [L,QSA]',
  '  RewriteRule ^api/quote/?$ api/quote.php [L,QSA]',
  '',
  '  # Legacy WordPress & deprecated route 301 redirects',
  ...htaccessRedirectRules,
  '</IfModule>',
  '',
  '<IfModule mod_setenvif.c>',
  '  SetEnvIf Request_URI "^/assets/fast/" IMMUTABLE_ASSET',
  '</IfModule>',
  '',
  '<IfModule mod_headers.c>',
  '  Header always set X-Content-Type-Options "nosniff"',
  '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
  '  Header always set X-Frame-Options "SAMEORIGIN"',
  '  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"',
  '  Header always set Strict-Transport-Security "max-age=31536000" env=IS_HTTPS',
  '',
  '  <FilesMatch "\\.html?$">',
  '    Header set Cache-Control "public, max-age=0, must-revalidate"',
  '  </FilesMatch>',
  '  <FilesMatch "\\.(css|js|mjs|json|bin|webmanifest)$">',
  '    Header set Cache-Control "public, max-age=2592000"',
  '  </FilesMatch>',
  '  <FilesMatch "\\.(woff2|webp|jpg|jpeg|png|svg|ico|mp4|webm|pdf)$">',
  '    Header set Cache-Control "public, max-age=604800, stale-while-revalidate=2592000"',
  '  </FilesMatch>',
  '  Header set Cache-Control "public, max-age=31536000, immutable" env=IMMUTABLE_ASSET',
  '</IfModule>',
  '',
  '<IfModule mod_deflate.c>',
  '  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript text/javascript application/json application/manifest+json image/svg+xml',
  '</IfModule>',
  ''
].join('\n');
fs.writeFileSync(path.join(OUT,'.htaccess'),htaccess);
fs.writeFileSync(path.join(OUT,'404.html'),renderPageHtml('/404.html','Page introuvable','Cette page n’est plus disponible. Recherchez directement votre produit ou référence dans le catalogue Bismart.',`<section class="section notfound-section"><div class="wrap"><div class="st-cta-card notfound-card"><div class="st-cta-dots" aria-hidden="true"></div><span class="st-status-chip"><span class="st-ping-dot"></span><span>Erreur 404</span></span><h1>Page introuvable.</h1><p>Le lien demandé n’existe plus ou a été déplacé. Recherchez directement votre produit ou référence dans notre catalogue technique.</p><form action="/catalogue/" role="search" class="trade-search notfound-search"><label for="nf-search">Rechercher dans le catalogue</label><div>${icon('search')}<input id="nf-search" name="recherche" type="search" placeholder="Produit, série ou référence (ex. Cocon QTZ, 1060208)" autocomplete="off"><button type="submit">Rechercher</button></div></form><div class="notfound-actions"><a class="st-pill-btn solid" href="/catalogue/"><span class="st-dash"></span><span>Ouvrir le catalogue</span></a><a class="st-pill-btn ghost" href="/"><span class="st-dash"></span><span>Retour à l’accueil</span></a><a class="st-pill-btn whatsapp" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20cherche%20une%20r%C3%A9f%C3%A9rence%20sur%20votre%20site." target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a></div></div></div></section>`));
console.log(`Built ${routes.length} pages, ${data.products.length} product families, ${aliases.length} legacy URL aliases.`);
