export function tradeHome({ cats, products, card, icon, partners, cta }) {
  const applications = Object.entries(cats).map(([id, category]) => `
    <a class="application-tile" href="/solutions/${id}/">
      <img src="/assets/${category.image}" alt="" width="140" height="140">
      <span>${category.short}</span>
    </a>`).join('');
  const featured = ['copert-et-copex-tubes-plastiques', 'regumat-s-130-stations-pour-circuits-de-chauffage-direct', 'cocon-qtz'];
  return `
    <section class="trade-hero">
      <img class="trade-photo" src="/assets/underfloor.jpg" alt="Pose d’un circuit de chauffage sur une dalle à plots" width="800" height="445" fetchpriority="high">
      <div class="wrap trade-hero-inner">
        <div class="trade-copy">
          <p class="trade-overline">Bismart · Équipements thermiques</p>
          <h1>Chauffage, régulation<br>et <em>hydraulique.</em></h1>
          <p class="trade-lead">Retrouvez les équipements et les fiches techniques pour dimensionner, installer et régler vos circuits.</p>
          <form action="/catalogue/" role="search" class="trade-search">
            <label for="quick-reference">Rechercher dans le catalogue</label>
            <div>${icon('search')}<input id="quick-reference" name="recherche" type="search" placeholder="Produit ou référence" autocomplete="off"><button type="submit">Rechercher</button></div>
          </form>
          <a class="floor-entry" href="/solutions/surface/">Préparer mon projet de plancher chauffant</a>
        </div>
      </div>
    </section>
    <section class="application-section wrap">
      <div class="trade-heading"><h2>Nos applications</h2><a class="text-link" href="/solutions/">Toutes les solutions</a></div>
      <div class="application-tiles">${applications}</div>
    </section>
    <section class="trade-about">
      <div class="wrap trade-about-grid">
        <div class="trade-about-media">
          <img src="/assets/smart-home.jpg" alt="Pilotage et solutions de chauffage Bismart" width="700" height="500" loading="lazy">
        </div>
        <div class="trade-about-copy">
          <p class="eyebrow">Qui sommes-nous</p>
          <h2>Des solutions complètes pour tous vos projets de chauffage.</h2>
          <p>Notre société propose des solutions complètes, optimisées pour tous les secteurs et types de chauffage grâce à nos gammes de produits offrant des performances et une fiabilité exceptionnelles.</p>
          <p>Grâce à notre expertise, nous répondons directement aux besoins de nos clients qui cherchent des solutions de chauffage.</p>
          <div class="trade-about-actions">
            <a class="btn" href="/contact/">Contactez-nous</a>
            <a class="text-link" href="/a-propos/">Découvrir notre expertise</a>
          </div>
        </div>
      </div>
    </section>
    <section class="featured-section"><div class="wrap">
      <div class="trade-heading"><h2>Sélection de produits</h2><a class="text-link" href="/catalogue/">Catalogue complet</a></div>
      <div class="featured-products">${featured.map(id => card(products.find(p => p.id === id))).join('')}</div>
    </div></section>
    <section class="trade-doc-callout"><div class="wrap"><div>
      <h2>Documentation technique</h2><p>Consultez les fiches par application ou retrouvez un document à partir d’une référence fabricant.</p>
    </div><a class="btn light" href="/documentation/">Accéder aux fiches PDF</a></div></section>
    ${partners()}${cta()}`;
}

export function technicalLibrary({ products, cats, escape, files, breadcrumb }) {
  const topics = Object.entries(cats).filter(([id]) => products.some(p => p.category === id && p.datasheet));
  const groups = topics.map(([id, category]) => {
    const sheets = new Map();
    for (const product of products.filter(p => p.category === id && p.datasheet)) {
      const members = sheets.get(product.datasheet) || [];
      members.push(product);
      sheets.set(product.datasheet, members);
    }
    const rows = [...sheets].map(([url, members]) => {
      const title = members.length === 1 ? members[0].name : members[0].name + ' et modèles associés';
      const terms = members.flatMap(p => [p.name, p.brand, ...p.variants.map(v => v.reference)]).join(' ');
      const size = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(files.get(url) / 1e6);
      return `<article class="sheet-row" data-document data-terms="${escape(terms)}">
        <div><h3>${escape(title)}</h3>
        <p class="sheet-models">${members.map(p => `<a href="/produits/${p.id}/">${escape(p.name)}</a>`).join(' · ')}</p></div>
        <a class="sheet-download" href="${escape(url)}" download aria-label="Télécharger la fiche PDF : ${escape(title)}">Télécharger <small>PDF · ${size} Mo</small></a>
      </article>`;
    }).join('');
    return `<section class="sheet-group" id="docs-${id}" data-sheet-group><h2>${escape(category.name)}</h2>${rows}</section>`;
  }).join('');
  return `<section class="page-intro"><div class="wrap">${breadcrumb([['Documentation']])}
      <h1>Documentation technique</h1><p class="lead">Fiches fabricant à consulter par application ou par référence produit.</p>
    </div></section>
    <section class="wrap library-grid"><aside class="library-aside"><h2>Par application</h2>
      <nav aria-label="Applications documentées">${topics.map(([id,c]) => `<a href="#docs-${id}">${escape(c.short)}</a>`).join('')}</nav>
      <a class="text-link" href="mailto:technique@bismart.tn">Contacter un technicien</a></aside>
      <div class="library-list"><label for="doc-search">Rechercher une fiche technique</label>
        <input id="doc-search" type="search" placeholder="Nom du produit ou référence" autocomplete="off">
        <p role="status" id="doc-count">${files.size} documents</p>${groups}
        <p id="doc-empty" hidden>Aucune fiche trouvée. Essayez une autre référence ou <a href="mailto:technique@bismart.tn">contactez notre équipe technique</a>.</p>
      </div>
    </section>`;
}

export function aboutPage({ cats, icon, products }) {
  const stIcons = {
    verified: '<path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor" stroke="none"/>',
    south: '<path d="M12 4v16m0 0-5-5m5 5 5-5"/>',
    arch: '<path d="m12 3 9 16H3L12 3Zm0 5.5L7.2 17h9.6L12 8.5Z"/>',
    grid: '<path d="M3 3h18v18H3V3Zm6 0v18m6-18v18M3 9h18M3 15h18"/>',
    pump: '<circle cx="12" cy="12" r="7"/><path d="M12 8v4l3 2M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    tune: '<path d="M4 6h10m4 0h2M14 4v4M4 12h4m4 0h8M8 10v4M4 18h12m4 0h0M16 16v4"/>',
    solar: '<circle cx="17" cy="7" r="3"/><path d="M3 13h11l2 7H1l2-7Zm3 0 1.5 7m4.5-7 1 7M2.2 16.5h12.6"/>',
    pipe: '<path d="M4 7h9a4 4 0 0 1 4 4v2a4 4 0 0 0 4 4h0M4 11h7a2 2 0 0 1 2 2v2a6 6 0 0 0 6 6h1"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    thermo: '<path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 9.4 8 10.8 4.6-1.4 8-5.8 8-10.8V6l-8-3Zm-1.2 12.6-2.8-2.8 1.4-1.4 1.4 1.4 4-4 1.4 1.4-5.4 5.4Z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
    support: '<path d="M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-6h4M4 13h4v6H6a2 2 0 0 1-2-2v-4Zm8 8h4"/>',
    arrow: '<path d="M5 12h14m0 0-5-5m5 5-5 5"/>',
    ear: '<path d="M6 10a6 6 0 1 1 10.3 4.2c-.9.9-1.3 1.8-1.5 2.8a3 3 0 0 1-5.8.5M10 10a2 2 0 1 1 3.4 1.4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2M8 15h2m4 0h2"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 13h8M8 17h6"/>',
    partner: '<path d="m11 17 2 2a1 1 0 0 0 1.4 0l4.6-4.6a2 2 0 0 0 0-2.8l-3.6-3.6a2 2 0 0 0-2.8 0L11 9.6 9.4 8a2 2 0 0 0-2.8 0L3 11.6a2 2 0 0 0 0 2.8L7.6 19a1 1 0 0 0 1.4 0l2-2Z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>'
  };
  const stSvg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${stIcons[k]}</svg>`;

  const marqueeCards = [
    { href: '/solutions/surface/', img: 'underfloor.jpg', ic: 'grid', tag: 'Diffusion douce', title: 'Surface chauffante', desc: 'Planchers chauffants basse température et confort thermique invisible.' },
    { href: '/solutions/chaufferie/', img: 'boiler-room.jpg', ic: 'pump', tag: 'Production collective', title: 'Local chaufferie', desc: 'Groupes de pompage, collecteurs acier inox et bouteilles de découplage.' },
    { href: '/solutions/regulation/', img: 'Regulation-et-Equilibrage1.jpg', ic: 'tune', tag: 'Hydraulique fine', title: 'Régulation & équilibrage', desc: 'Vannes thermostatiques motorisées et équilibrage dynamique Oventrop.' },
    { href: '/solutions/solaire/', img: 'solaire.jpg', ic: 'solar', tag: 'Énergie renouvelable', title: 'Solaire thermique', desc: 'Capteurs sélectifs haute efficacité et ballons tampons Cordivari.' },
    { href: '/produits/copert-et-copex-tubes-plastiques/', img: '1402152_2_frei-1024x973.jpg', ic: 'pipe', tag: 'Distribution réseau', title: 'Tubes PE-RT & PEX', desc: 'Tuyauteries avec barrière anti-oxygène EVOH certifiée DIN 4726.' },
    { href: '/produits/regumat-s-130-stations-pour-circuits-de-chauffage-direct/', img: 'Local-chaufferie2.jpg', ic: 'gear', tag: 'Génie climatique', title: 'Stations Regumat', desc: 'Groupes hydrauliques Oventrop pré-montés et isolés pour chaufferies.' },
    { href: '/produits/cofloor-systeme-de-dalle-a-plots/', img: '1402210_frei-1-1024x1024.jpg', ic: 'grid', tag: 'Isolation & pose', title: 'Système Cofloor', desc: 'Dalles à plots isolantes pour une pose rapide et régulière des tubes.' }
  ];

  const renderMarqueeCard = (c, dup = false) => `
    <a class="st-tech-card" href="${c.href}"${dup ? ' tabindex="-1" aria-hidden="true"' : ''}>
      <img src="/assets/${c.img}" alt="${dup ? '' : c.title}" width="288" height="384" loading="lazy">
      <div class="st-tech-scrim"></div>
      <div class="st-tech-content">
        <span class="st-tech-icon">${stSvg(c.ic)}</span>
        <span class="st-tech-tag">${c.tag}</span>
        <h3>${c.title}</h3>
        <div class="st-tech-desc"><p>${c.desc}</p></div>
      </div>
    </a>`;

  const values = [
    { ic: 'thermo', img: 'underfloor.jpg', title: 'Votre confort', text: 'Température homogène, acoustique silencieuse et régulation millimétrée au quotidien pour les occupants.' },
    { ic: 'shield', img: 'hero-heating.jpg', title: 'Fiabilité', text: 'Composants européens certifiés aux normes les plus rigoureuses (DIN, EN, CE) pour une longévité éprouvée.' },
    { ic: 'leaf', img: 'solaire.jpg', title: 'Impact vert', text: 'Maîtrise rigoureuse des consommations énergétiques et valorisation maximale des apports solaires.' },
    { ic: 'trend', img: 'Regulation-et-Equilibrage1.jpg', title: 'Efficacité', text: 'Rendements hydrauliques optimaux, équilibrage précis et pertes de charge maîtrisées sur chaque circuit.' },
    { ic: 'support', img: 'boiler-room.jpg', title: 'Orientation client', text: 'Accompagnement de l’étude thermique initiale jusqu’à la mise en service et au suivi sur chantier.' }
  ];

  const steps = [
    { num: 'Étape 01', sub: 'Départ thermique', title: 'Écoute', ic: 'ear', cls: 'step-hot', text: 'Analyse approfondie du cahier des charges, de l’enveloppe du bâtiment et des contraintes architecturales.' },
    { num: 'Étape 02', sub: 'Calcul des débits ΔT', title: 'Étude', ic: 'calc', cls: 'step-white-hot', text: 'Dimensionnement précis des débits, puissances thermiques et sélection optimale des gammes hydrauliques.' },
    { num: 'Étape 03', sub: 'Spécifications & fiches', title: 'Références', ic: 'doc', cls: 'step-slate', text: 'Remise des fiches techniques détaillées, schémas hydrauliques et documentations normatives.' },
    { num: 'Étape 04', sub: 'Partenaires Européens', title: 'Partenaires', ic: 'partner', cls: 'step-white-cold', text: 'Équipements reconnus d’Oventrop, Cordivari, Cosmosolar et Viessmann sélectionnés pour votre projet.' },
    { num: 'Étape 05', sub: 'Contrôle & Épreuve', title: 'Chantier', ic: 'wrench', cls: 'step-dark-cold', text: 'Suivi technique sur site, assistance à la mise en œuvre et réactivité directe depuis Nouvelle Ariana.' }
  ];

  const partnerCards = [
    { name: 'Oventrop', country: 'Allemagne', flag: 'de', meta: 'Vannes & Régulation', logo: 'OV_Logo_Claim.jpg' },
    { name: 'Cordivari', country: 'Italie', flag: 'it', meta: 'Ballons & Chaleur', logo: 'cordivari-1024x202.png' },
    { name: 'Cosmosolar', country: 'Grèce', flag: 'gr', meta: 'Capteurs Solaires', logo: 'cosmosolarf.png' },
    { name: 'Viessmann', country: 'Allemagne', flag: 'de', meta: 'Systèmes Thermiques', logo: 'img-logo.jpeg' }
  ];

  const renderPartner = (partner, duplicate) => {
    const { name, country, flag, meta, logo } = partner;
    const hasProducts = products.some(product => product.brand === name);
    const content = `
      <img src="/assets/${logo}" alt="" width="150" height="40" loading="lazy">
      <strong>${name}</strong>
      <span><span class="st-country-flag flag-${flag}" aria-hidden="true"></span> ${country} · ${meta}</span>`;
    return `<li${duplicate ? ' aria-hidden="true"' : ''}>${hasProducts
      ? `<a class="st-partner-box" href="/catalogue/?recherche=${encodeURIComponent(name)}"${duplicate ? ' tabindex="-1"' : ''}>${content}<b>Voir les produits</b></a>`
      : `<div class="st-partner-box">${content}</div>`}</li>`;
  };

  return `
    <div class="st-about">
      <!-- 1. HERO WITH ANIMATED HYDRAULIC FLOW PULSES -->
      <section class="st-hero">
        <div class="st-hero-bg">
          <img src="/assets/underfloor.jpg" alt="Système de plancher chauffant et collecteurs hydrauliques Bismart" width="1440" height="620" fetchpriority="high">
          <div class="st-hero-scrim"></div>
          <div class="st-hero-dots"></div>
          <svg class="st-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 600" aria-hidden="true">
            <defs>
              <linearGradient id="heroHotGrad" x1="0%" x2="100%" y1="0%" y2="0%">
                <stop offset="0%" stop-color="#e26921" stop-opacity="0"/>
                <stop offset="30%" stop-color="#e26921" stop-opacity="0.85"/>
                <stop offset="70%" stop-color="#ffae71" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#e26921" stop-opacity="0.1"/>
              </linearGradient>
              <linearGradient id="heroColdGrad" x1="0%" x2="100%" y1="0%" y2="0%">
                <stop offset="0%" stop-color="#0088cc" stop-opacity="0.1"/>
                <stop offset="30%" stop-color="#0088cc" stop-opacity="0.85"/>
                <stop offset="70%" stop-color="#38bdf8" stop-opacity="0.85"/>
                <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path d="M-50,220 L380,220 L440,280 L1100,280 L1180,360 L1500,360" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="2"/>
            <path d="M-50,240 L370,240 L430,300 L1090,300 L1170,380 L1500,380" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="2"/>
            <path class="hydraulic-flow-hot" d="M-50,220 L380,220 L440,280 L1100,280 L1180,360 L1500,360" fill="none" stroke="url(#heroHotGrad)" stroke-linecap="round" stroke-width="2.5"/>
            <path class="hydraulic-flow-cold" d="M-50,240 L370,240 L430,300 L1090,300 L1170,380 L1500,380" fill="none" stroke="url(#heroColdGrad)" stroke-linecap="round" stroke-width="2.5"/>
          </svg>
        </div>

        <div class="wrap st-hero-grid">
          <div class="st-hero-copy">
            <div class="st-status-chip">
              <span class="st-ping-dot"></span>
              <span>Nouvelle Ariana · Tunisie</span>
            </div>
            <h1>À propos de Bismart</h1>
            <p class="st-hero-lead">Des solutions complètes et optimisées pour le chauffage, le rafraîchissement de surface, la régulation hydraulique et le solaire thermique.</p>
            <div class="st-hero-actions">
              <a class="st-pill-btn ghost" href="#qui-sommes-nous"><span class="st-dash"></span><span>En savoir plus</span></a>
              <a class="st-method-link" href="#demarche"><span>Notre méthodologie</span>${stSvg('south')}</a>
            </div>
          </div>

          <div class="st-hero-badge-wrap">
            <aside class="st-frosted-card" aria-label="Spécifications catalogue Bismart">
              <div class="st-frosted-top">
                <span>Spécifications Catalogue</span>
                <span class="st-verified">${stSvg('verified')}</span>
              </div>
              <div class="st-frosted-stats">
                <div><strong>36</strong><span>Gammes certifiées</span></div>
                <div><strong class="accent">244</strong><span>Références catalogue</span></div>
              </div>
              <div class="st-flow-meter">
                <div class="st-flow-labels">
                  <span class="hot"><i></i>Départ 45°C</span>
                  <span class="cold"><i></i>Retour 35°C</span>
                </div>
                <div class="st-flow-bar"><span class="hot"></span><span class="cold"></span></div>
                <small>Conformité DIN EN 1264 &amp; CE</small>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <!-- 2. QUI SOMMES-NOUS -->
      <section class="st-section st-bg-fade" id="qui-sommes-nous">
        <div class="wrap st-grid-12">
          <div class="st-col-6 st-collage">
            <div class="st-collage-back">
              <img src="/assets/boiler-room.jpg" alt="Local chaufferie moderne et distribution hydraulique Bismart" width="720" height="540" loading="lazy">
            </div>
            <div class="st-collage-front">
              <div class="st-collage-front-img">
                <img src="/assets/hero-heating.jpg" alt="Collecteur en acier inoxydable et régulation de plancher chauffant" width="460" height="345" loading="lazy">
              </div>
              <div class="st-collage-caption">
                <span class="st-collage-caption-left">${stSvg('arch')}<strong>36 gammes · 244 références</strong></span>
                <span class="st-dot-orange"></span>
              </div>
            </div>
          </div>

          <div class="st-col-6 st-copy-stack">
            <div>
              <span class="st-eyebrow">Notre histoire &amp; mission</span>
              <h2>Qui sommes-nous</h2>
              <span class="st-bar" aria-hidden="true"></span>
            </div>
            <p>Notre société <strong>Bismart</strong> propose des solutions complètes, optimisées pour tous les secteurs et types de chauffage grâce à nos gammes de produits offrant des <strong>performances et une fiabilité exceptionnelles</strong>.</p>
            <p>Grâce à notre <strong>expertise</strong>, nous répondons directement aux besoins de nos clients qui cherchent des solutions de chauffage.</p>
            <ul class="st-checks">
              <li><span class="chk hot">✓</span><span>Départ et distribution régulée haute efficacité énergétique</span></li>
              <li><span class="chk cold">✓</span><span>Équilibrage dynamique et retour hydraulique maîtrisé</span></li>
            </ul>
            <div>
              <a class="st-pill-btn solid" href="#demarche"><span class="st-dash"></span><span>Découvrir notre approche</span></a>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. L'EXPERTISE AU SERVICE DE VOTRE CONFORT -->
      <section class="st-section st-bg-slate-soft">
        <div class="wrap st-grid-12">
          <div class="st-col-6 st-copy-stack">
            <div>
              <span class="st-eyebrow">Accompagnement Technique</span>
              <h2>L’expertise au service de votre confort</h2>
              <span class="st-bar" aria-hidden="true"></span>
            </div>
            <p>De la sélection des modules hydrauliques à l’équilibrage des réseaux de distribution, <strong>Bismart</strong> intervient aux côtés des bureaux d’études techniques, architectes, installateurs et promoteurs immobiliers pour accompagner vos projets sur l’ensemble du territoire tunisien.</p>
            <p>Notre équipe vous aide à associer chaque composant avec cohérence : pertes de charge, régulation des débits, tubes PE-RT/PEX et collecteurs de distribution certifiés.</p>
            <div class="st-spec-trio">
              <div class="st-spec-box"><strong class="hot">DIN 4726</strong><span>Norme Tubes</span></div>
              <div class="st-spec-box"><strong class="cold">ΔT Régulé</strong><span>Équilibrage Débit</span></div>
              <div class="st-spec-box"><strong class="hot">CE / EN</strong><span>Qualité Certifiée</span></div>
            </div>
            <div>
              <a class="st-pill-btn solid" href="#demande-etude"><span class="st-dash"></span><span>Parler à notre équipe</span></a>
            </div>
          </div>

          <div class="st-col-6">
            <div class="st-blueprint-card">
              <div class="st-blueprint-dots"></div>
              <div class="st-blueprint-inner">
                <div class="st-blueprint-head">
                  <span class="tag">Plateforme Technique Bismart</span>
                  <span class="pill">ISO · DIN · EN</span>
                </div>
                <div class="st-blueprint-photo">
                  <img src="/assets/hero-heating.jpg" alt="Collecteurs et modules de distribution hydraulique Bismart" width="680" height="382" loading="lazy">
                  <div class="st-blueprint-photo-bar">
                    <span>MODULES DE DISTRIBUTION HYDRAULIQUE</span>
                    <span class="accent">SÉLECTION VÉRIFIÉE</span>
                  </div>
                </div>
                <div class="st-blueprint-stats">
                  <div><strong class="accent">36</strong><span>Gammes thermiques</span></div>
                  <div><strong>244</strong><span>Références catalogue</span></div>
                  <div><strong class="accent">4</strong><span>Partenaires Européens</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. PANORAMA DES TECHNOLOGIES (AUTO-SCROLLING CAROUSEL) -->
      <section class="st-section st-bg-white st-overflow-hidden">
        <div class="wrap st-center-head">
          <span class="st-eyebrow">Panorama des Technologies</span>
          <h2>L’excellence européenne au service de solutions fiables et durables.</h2>
          <span class="st-bar" aria-hidden="true"></span>
        </div>
        <div class="st-carousel" data-carousel>
          <button class="st-carousel-btn prev" type="button" aria-label="Défiler vers la gauche" data-carousel-prev>‹</button>
          <div class="st-marquee-wrap" data-carousel-viewport>
            <div class="st-marquee-track" data-carousel-track>
              ${marqueeCards.map(c => renderMarqueeCard(c, false)).join('')}
              ${marqueeCards.map(c => renderMarqueeCard(c, true)).join('')}
            </div>
          </div>
          <button class="st-carousel-btn next" type="button" aria-label="Défiler vers la droite" data-carousel-next>›</button>
        </div>
      </section>

      <!-- 5. NOS VALEURS (DARK SLATE WITH PHOTO-REVEAL HOVER CARDS) -->
      <section class="st-section st-bg-dark">
        <div class="wrap">
          <div class="st-dark-head">
            <span class="st-eyebrow light">Éthique &amp; Rigueur</span>
            <h2>Nos Valeurs</h2>
            <span class="st-bar" aria-hidden="true"></span>
            <p>Les principes d’ingénierie et de rigueur qui guident chaque projet chez Bismart.</p>
          </div>
          <div class="st-values-grid">
            ${values.map(v => `
              <article class="st-val-card">
                <div class="st-val-bg">
                  <img src="/assets/${v.img}" alt="${v.title}" width="320" height="260" loading="lazy">
                  <div class="st-val-scrim"></div>
                </div>
                <div class="st-val-body">
                  <div class="st-val-top">
                    <span class="st-val-icon">${stSvg(v.ic)}</span>
                    <span class="st-val-arrow">${stSvg('arrow')}</span>
                  </div>
                  <div>
                    <h3>${v.title}</h3>
                    <p>${v.text}</p>
                  </div>
                </div>
              </article>`).join('')}
          </div>
        </div>
      </section>

      <!-- 6. NOTRE DÉMARCHE & ENGAGEMENTS (ANIMATED DUAL HYDRAULIC CONDUIT) -->
      <section class="st-section st-bg-cad" id="demarche">
        <div class="wrap">
          <div class="st-center-head">
            <div class="st-circuit-legend">
              <span class="hot"><i class="st-ping-dot"></i>Circuit Aller (Chaud)</span>
              <span class="sep">|</span>
              <span class="cold"><i class="st-ping-dot cold"></i>Circuit Retour (Régulé)</span>
            </div>
            <h2>Notre démarche &amp; engagements</h2>
            <span class="st-bar" aria-hidden="true"></span>
            <p class="st-sub">Un processus d’accompagnement continu de l’étape 01 à 05, garantissant la cohérence technique de vos installations.</p>
          </div>

          <div class="st-pipeline" aria-hidden="true">
            <div class="st-pipeline-labels">
              <span class="hot">01. Diagnostic &amp; Écoute</span>
              <span class="hot">02. Dimensionnement</span>
              <span class="mid">03. Validation Fiches</span>
              <span class="cold">04. Marques Europe</span>
              <span class="cold">05. Suivi Chantier</span>
            </div>
            <svg class="st-pipeline-svg" preserveAspectRatio="none" viewBox="0 0 1000 48">
              <defs>
                <linearGradient id="pipeHotGradient" x1="0%" x2="100%" y1="0%" y2="0%">
                  <stop offset="0%" stop-color="#e26921"/><stop offset="60%" stop-color="#ec772e"/><stop offset="100%" stop-color="#ffae71"/>
                </linearGradient>
                <linearGradient id="pipeColdGradient" x1="0%" x2="100%" y1="0%" y2="0%">
                  <stop offset="0%" stop-color="#0088cc"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#38bdf8"/>
                </linearGradient>
              </defs>
              <path d="M 60 14 L 940 14" fill="none" stroke="#d6dce0" stroke-linecap="round" stroke-width="4"/>
              <path d="M 60 34 L 940 34" fill="none" stroke="#d6dce0" stroke-linecap="round" stroke-width="4"/>
              <path class="hydraulic-flow-hot" d="M 60 14 L 940 14" fill="none" stroke="url(#pipeHotGradient)" stroke-linecap="round" stroke-width="4"/>
              <path class="hydraulic-flow-cold" d="M 60 34 L 940 34" fill="none" stroke="url(#pipeColdGradient)" stroke-linecap="round" stroke-width="4"/>
              <circle cx="60" cy="14" fill="#e26921" r="5" stroke="#fff" stroke-width="2"/><circle cx="60" cy="34" fill="#0088cc" r="5" stroke="#fff" stroke-width="2"/>
              <line stroke="#b8c9d6" stroke-dasharray="2,2" stroke-width="1.5" x1="60" x2="60" y1="19" y2="29"/>
              <circle cx="280" cy="14" fill="#e26921" r="5" stroke="#fff" stroke-width="2"/><circle cx="280" cy="34" fill="#0088cc" r="5" stroke="#fff" stroke-width="2"/>
              <line stroke="#b8c9d6" stroke-dasharray="2,2" stroke-width="1.5" x1="280" x2="280" y1="19" y2="29"/>
              <circle cx="500" cy="14" fill="#ec772e" r="6" stroke="#fff" stroke-width="2.5"/><circle cx="500" cy="34" fill="#2563eb" r="6" stroke="#fff" stroke-width="2.5"/>
              <rect fill="#4e5e69" height="12" rx="2" stroke="#fff" stroke-width="1" width="6" x="497" y="18"/>
              <circle cx="720" cy="14" fill="#ffae71" r="5" stroke="#fff" stroke-width="2"/><circle cx="720" cy="34" fill="#0088cc" r="5" stroke="#fff" stroke-width="2"/>
              <line stroke="#b8c9d6" stroke-dasharray="2,2" stroke-width="1.5" x1="720" x2="720" y1="19" y2="29"/>
              <circle cx="940" cy="14" fill="#ffae71" r="5" stroke="#fff" stroke-width="2"/><circle cx="940" cy="34" fill="#38bdf8" r="5" stroke="#fff" stroke-width="2"/>
              <path d="M 940 14 C 955 14, 955 34, 940 34" fill="none" stroke="#2563eb" stroke-width="3"/>
            </svg>
          </div>

          <div class="st-steps-grid">
            ${steps.map(s => `
              <article class="st-step-card ${s.cls}" tabindex="0">
                <div class="st-step-top">
                  <span>${s.num}</span>
                  <span class="st-step-ic">${stSvg(s.ic)}</span>
                </div>
                <div class="st-step-bottom">
                  <div class="st-step-sub"><i></i><span>${s.sub}</span></div>
                  <h3>${s.title}</h3>
                  <div class="st-step-reveal">
                    <div class="st-step-reveal-inner">
                      <p>${s.text}</p>
                    </div>
                  </div>
                </div>
              </article>`).join('')}
          </div>
        </div>
      </section>

      <!-- 7. PARTENAIRES & CONSULTATION SHOWROOM CTA -->
      <section class="st-section st-bg-white" id="demande-etude">
        <div class="wrap">
          <div class="st-center-head">
            <span class="st-eyebrow">Garantie Européenne</span>
            <h2 class="st-h2-md">Partenaires industriels européens</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>

          <div class="st-carousel st-partners-carousel" data-carousel role="region" aria-label="Marques partenaires">
            <button class="st-carousel-btn prev" type="button" aria-label="Marques précédentes" data-carousel-prev>‹</button>
            <div class="st-marquee-wrap" data-carousel-viewport>
              <ul class="st-marquee-track" data-carousel-track>
                ${partnerCards.map(partner => renderPartner(partner, false)).join('')}
                ${partnerCards.map(partner => renderPartner(partner, true)).join('')}
              </ul>
            </div>
            <button class="st-carousel-btn next" type="button" aria-label="Marques suivantes" data-carousel-next>›</button>
          </div>

          <div class="st-cta-card">
            <div class="st-cta-dots"></div>
            <svg class="st-cta-rings" viewBox="0 0 200 200" aria-hidden="true">
              <circle class="hydraulic-flow-slow-hot" cx="100" cy="100" fill="none" r="70" stroke="#e26921" stroke-width="3"/>
              <circle class="hydraulic-flow-slow-cold" cx="100" cy="100" fill="none" r="86" stroke="#0088cc" stroke-width="2.5"/>
            </svg>
            <div class="st-cta-inner">
              <div class="st-cta-copy">
                <span class="st-cta-loc">${icon('pin')}<span>Agence &amp; Conseil Technique · 32 Av. Habib Bourguiba, Nouvelle Ariana</span></span>
                <h2>Un projet de chauffage ou solaire en Tunisie ?</h2>
                <p>Échangez avec notre équipe technique autour de vos plans, sélectionnez les références adaptées dans notre catalogue ou préparez directement votre demande de devis.</p>
              </div>
              <div class="st-cta-btns">
                <a class="st-pill-btn solid" href="/contact/"><span class="st-dash"></span><span>Demander un devis</span></a>
                <a class="st-pill-btn dark-outline" href="tel:+21671718323">${icon('phone')}<span>+216 71 718 323</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
