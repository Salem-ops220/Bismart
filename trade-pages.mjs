import { pageHero } from './page-hero.mjs';
const WHATSAPP_NUM = '21692444736';
const waHref = (text) => `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(text)}`;
export const waIcon = '<svg class="wa-mark" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" stroke="none" aria-hidden="true"><path fill-rule="evenodd" d="M12.06.8a11.1 11.1 0 0 0-9.62 16.64L.85 23.25l5.96-1.56A11.1 11.1 0 1 0 12.06.8Zm0 1.95a9.15 9.15 0 1 1-4.64 17.04l-.34-.2-3.46.91.92-3.37-.22-.36a9.15 9.15 0 0 1 7.74-14.02Z"/><path d="M8.7 6.7c-.18-.42-.38-.44-.74-.44h-.59c-.33 0-.63.12-.89.41-.39.42-1.21 1.26-1.21 2.95 0 1.74 1.26 3.41 1.44 3.65.18.24 2.47 3.79 6.04 5.18 2.99 1.17 3.6.91 4.25.85.66-.06 2.1-.86 2.39-1.69.29-.82.29-1.53.2-1.68-.09-.15-.32-.24-.68-.41l-2.45-1.17c-.38-.18-.63-.27-.89.12l-1.12 1.39c-.2.23-.42.26-.77.08a9.59 9.59 0 0 1-2.88-1.78 10.69 10.69 0 0 1-2-2.49c-.19-.34-.01-.53.15-.72.42-.47.93-1.05 1.02-1.35.07-.19.03-.38-.06-.56Z" transform="translate(1.48 1.04) scale(.86)"/></svg>';

const homePartnerData = [
  { name: 'Oventrop', country: 'Allemagne', flag: 'de', meta: 'Vannes & Régulation', logo: 'OV_Logo_Claim.jpg' },
  { name: 'Pettinaroli', country: 'Italie', flag: 'it', meta: 'Équilibrage & PICV', logo: 'pettinaroli/logo.png' },
  { name: 'Cordivari', country: 'Italie', flag: 'it', meta: 'Ballons & Thermique', logo: 'cordivari-1024x202.png' },
  { name: 'Cosmosolar', country: 'Grèce', flag: 'gr', meta: 'Capteurs Solaires', logo: 'cosmosolarf.png' },
  { name: 'Viessmann', country: 'Allemagne', flag: 'de', meta: 'Systèmes Thermiques', logo: 'img-logo.jpeg' }
];

import { readFileSync } from 'node:fs';
const explorerTemplate=readFileSync(new URL('./scripts/hydraulic-explorer.html',import.meta.url),'utf8');

export function hydraulicCircuits(products) {
  const byId = new Map(products.map(p => [p.id, p]));
  const allSystems = [
    {
      id: 'surface',
      label: 'Plancher chauffant',
      badge: 'Basse température · 35–45 °C',
      subtitle: 'Cliquez sur un numéro du schéma pour inspecter le composant, accéder à sa fiche produit ou l’ajouter directement au devis.',
      hotspots: [
        { num: 1, x: 22, y: 76, id: 'cofloor-systeme-de-dalle-a-plots', short: 'Dalle à plots Cofloor', role: 'Support isolant à plots qui fixe le pas de pose du tube et protège l’isolation thermique avant le coulage de la chape.' },
        { num: 2, x: 52, y: 72, id: 'copert-et-copex-tubes-plastiques', short: 'Tubes PE-RT / PEX Copert', role: 'Boucles de circulation d’eau basse température à barrière anti-oxygène pour une diffusion douce et homogène dans toute la pièce.' },
        { num: 3, x: 74, y: 42, id: 'multidis-sf-sfb', short: 'Collecteur Multidis SF/SFB', role: 'Répartit et équilibre les débits hydrauliques entre chaque boucle de plancher chauffant avec régulation de pression différentielle.' },
        { num: 4, x: 46, y: 31, id: 'regufloor-stations-de-regulation-pour-surfaces-chauffantes', short: 'Station Regufloor', role: 'Maintient une température de départ basse constante pour le circuit de surface à partir du réseau primaire.' },
        { num: 5, x: 21, y: 34, id: 'unibox-e-rtl-regulation-de-la-temperature-de-retour', short: 'Régulation Unibox E-RTL', role: 'Limiteur de température de retour et régulation encastrée pièce par pièce pour un confort précis.' }
      ],
      svg: `
        <svg viewBox="0 0 640 360" class="hm-schematic-svg" role="img" aria-label="Schéma hydraulique d’un plancher chauffant Bismart">
          <defs>
            <linearGradient id="schHot" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#e26921"/><stop offset="100%" stop-color="#ffae71"/></linearGradient>
            <linearGradient id="schCold" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0088cc"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient>
          </defs>
          <!-- Room & Wall background -->
          <rect x="28" y="34" width="584" height="178" rx="10" fill="rgba(255,255,255,.03)" stroke="rgba(215,228,241,.14)"/>
          <!-- Wall thermostat box (5) -->
          <rect x="108" y="96" width="52" height="54" rx="8" fill="#2c3a46" stroke="#ffae71" stroke-width="1.6"/>
          <circle cx="134" cy="123" r="14" fill="none" stroke="#ffae71" stroke-width="1.6"/>
          <text x="134" y="166" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">UNIBOX</text>
          <!-- Mixing station Regufloor (4) -->
          <rect x="256" y="78" width="76" height="68" rx="10" fill="#2c3a46" stroke="#ec772e" stroke-width="1.8"/>
          <circle cx="294" cy="112" r="16" fill="#222c34" stroke="#ffae71" stroke-width="2"/>
          <path d="M287 112 L299 105 L299 119 Z" fill="#ffae71"/>
          <text x="294" y="162" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">REGUFLOOR</text>
          <!-- Manifold Multidis (3) -->
          <rect x="404" y="106" width="144" height="20" rx="5" fill="#c25204" opacity=".9"/>
          <rect x="404" y="142" width="144" height="20" rx="5" fill="#0077b6" opacity=".9"/>
          <line x1="426" y1="126" x2="426" y2="212" stroke="#ec772e" stroke-width="2.5"/>
          <line x1="454" y1="126" x2="454" y2="212" stroke="#ec772e" stroke-width="2.5"/>
          <line x1="482" y1="126" x2="482" y2="212" stroke="#ec772e" stroke-width="2.5"/>
          <line x1="510" y1="162" x2="510" y2="212" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="534" y1="162" x2="534" y2="212" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="476" y="96" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">COLLECTEUR MULTIDIS</text>
          <!-- Supply / Return links between Regufloor and Manifold -->
          <path d="M332 100 H404" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="5"/>
          <path class="hydraulic-flow-hot" d="M332 100 H404" fill="none" stroke="url(#schHot)" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M404 152 H356 V132 H332" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="5"/>
          <path class="hydraulic-flow-cold" d="M404 152 H356 V132 H332" fill="none" stroke="url(#schCold)" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Signal dashed line from Unibox to manifold -->
          <path d="M160 116 H256" fill="none" stroke="#ffae71" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>
          <!-- Floor Slab Layers (Cofloor + Tubes Copert) -->
          <rect x="28" y="212" width="584" height="114" rx="10" fill="#18222a" stroke="rgba(215,228,241,.22)"/>
          <!-- Screed / chape -->
          <rect x="38" y="220" width="564" height="32" rx="4" fill="rgba(215,228,241,.08)"/>
          <text x="588" y="240" fill="#9fb2c1" font-size="10" font-weight="700" text-anchor="end">CHAPE FLUIDE</text>
          <!-- Cofloor studded panel (1) -->
          <rect x="38" y="256" width="564" height="58" rx="4" fill="rgba(236,119,46,.08)" stroke="rgba(236,119,46,.3)" stroke-dasharray="4 4"/>
          <g fill="#2e3d49" stroke="rgba(255,255,255,.2)">
            <rect x="64" y="274" width="18" height="22" rx="4"/><rect x="114" y="274" width="18" height="22" rx="4"/><rect x="164" y="274" width="18" height="22" rx="4"/><rect x="214" y="274" width="18" height="22" rx="4"/><rect x="264" y="274" width="18" height="22" rx="4"/><rect x="314" y="274" width="18" height="22" rx="4"/><rect x="364" y="274" width="18" height="22" rx="4"/><rect x="414" y="274" width="18" height="22" rx="4"/><rect x="464" y="274" width="18" height="22" rx="4"/><rect x="514" y="274" width="18" height="22" rx="4"/>
          </g>
          <!-- Animated Floor Heating Serpentine Loop (2) -->
          <path d="M426 212 V264 H92 C78 264 78 286 92 286 H538 C552 286 552 304 538 304 H126" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="7" stroke-linecap="round"/>
          <path class="hydraulic-flow-hot" d="M426 212 V264 H92 C78 264 78 286 92 286 H330" fill="none" stroke="url(#schHot)" stroke-width="4" stroke-linecap="round"/>
          <path class="hydraulic-flow-cold" d="M330 286 H538 C552 286 552 304 538 304 H126" fill="none" stroke="url(#schCold)" stroke-width="4" stroke-linecap="round"/>
          <text x="588" y="308" fill="#ffae71" font-size="10" font-weight="700" text-anchor="end">DALLE COFLOOR + TUBES COPERT</text>
        </svg>`
    },
    {
      id: 'chaufferie',
      label: 'Local chaufferie',
      badge: 'Production, distribution & ECS',
      subtitle: 'Explorez l’architecture type d’une chaufferie équipée en stations Regumat, découplage HydroFixx, équilibrage PICV et ballon Cordivari.',
      hotspots: [
        { num: 1, x: 38, y: 31, id: 'regumat-s-130-stations-pour-circuits-de-chauffage-direct', short: 'Station Regumat S-130', role: 'Module hydraulique pré-assemblé pour alimenter un circuit de chauffage direct avec robinets d’isolement et thermomètres.' },
        { num: 2, x: 58, y: 31, id: 'regumat-m-130-stations-pour-circuits-de-chauffage-melange', short: 'Station Regumat M-130', role: 'Station avec vanne mélangeuse 3 voies pour réguler la température d’un circuit secondaire (plancher ou radiateurs).' },
        { num: 3, x: 48, y: 69, id: 'hydrofixx-combinaisons-echangeur-hydraulique-bloc-de-repartition', short: 'Collecteur HydroFixx', role: 'Combine bouteille de découplage hydraulique et bloc de répartition pour équilibrer le primaire et les départs multiples.' },
        { num: 4, x: 78, y: 38, id: 'cocon-qtz', short: 'Vanne PICV Cocon QTZ', role: 'Vanne de régulation indépendante de la pression. Elle limite le débit de la branche à la valeur préréglée dans sa plage de fonctionnement.' },
        { num: 5, x: 18, y: 64, id: 'ballon-e-c-s', short: 'Ballon ECS Cordivari BOLLY® 1 ST', role: 'Ballon d’eau chaude sanitaire à échangeur performant pour stocker et distribuer l’ECS en résidentiel ou tertiaire.' }
      ],
      svg: `
        <svg viewBox="0 0 640 360" class="hm-schematic-svg" role="img" aria-label="Schéma hydraulique d’un local chaufferie Bismart">
          <defs>
            <linearGradient id="chHot" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#e26921"/><stop offset="100%" stop-color="#ffae71"/></linearGradient>
            <linearGradient id="chCold" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#0088cc"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient>
          </defs>
          <rect x="28" y="34" width="584" height="292" rx="10" fill="rgba(255,255,255,.03)" stroke="rgba(215,228,241,.14)"/>
          <!-- Cordivari Tank (5) -->
          <rect x="74" y="138" width="82" height="154" rx="34" fill="#2c3a46" stroke="#ffae71" stroke-width="2"/>
          <path d="M94 234 C124 224 124 214 94 204 C124 194 124 184 94 174" fill="none" stroke="#ec772e" stroke-width="2.5" stroke-linecap="round"/>
          <text x="115" y="312" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">BALLON ECS</text>
          <!-- HydroFixx Manifold / Separator (3) -->
          <rect x="218" y="218" width="194" height="50" rx="8" fill="#1f2a33" stroke="#ec772e" stroke-width="2"/>
          <line x1="228" y1="234" x2="402" y2="234" stroke="#ec772e" stroke-width="3"/>
          <line x1="228" y1="252" x2="402" y2="252" stroke="#38bdf8" stroke-width="3"/>
          <text x="315" y="288" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">COLLECTEUR HYDROFIXX</text>
          <!-- Regumat S-130 (1) -->
          <rect x="212" y="84" width="66" height="82" rx="8" fill="#2c3a46" stroke="rgba(215,228,241,.35)" stroke-width="1.6"/>
          <circle cx="232" cy="112" r="9" fill="#c25204"/><circle cx="258" cy="112" r="9" fill="#0077b6"/>
          <text x="245" y="72" fill="#bdc8d2" font-size="10" font-weight="700" text-anchor="middle">REGUMAT S</text>
          <!-- Regumat M-130 (2) -->
          <rect x="336" y="84" width="66" height="82" rx="8" fill="#2c3a46" stroke="rgba(215,228,241,.35)" stroke-width="1.6"/>
          <circle cx="356" cy="112" r="9" fill="#c25204"/><circle cx="382" cy="112" r="9" fill="#0077b6"/>
          <rect x="358" y="136" width="22" height="18" rx="3" fill="#ffae71"/>
          <text x="369" y="72" fill="#bdc8d2" font-size="10" font-weight="700" text-anchor="middle">REGUMAT M</text>
          <!-- PICV Cocon QTZ (4) -->
          <g transform="translate(494 128)">
            <polygon points="-24,-14 0,0 -24,14" fill="#c25204" stroke="#ffae71" stroke-width="1.4"/>
            <polygon points="24,-14 0,0 24,14" fill="#c25204" stroke="#ffae71" stroke-width="1.4"/>
            <rect x="-12" y="-36" width="24" height="22" rx="4" fill="#2c3a46" stroke="#38bdf8" stroke-width="1.6"/>
            <line x1="0" y1="-14" x2="0" y2="0" stroke="#fff" stroke-width="2"/>
          </g>
          <text x="494" y="168" fill="#bdc8d2" font-size="10.5" font-weight="700" text-anchor="middle">COCON QTZ (PICV)</text>
          <!-- Animated pipes connecting Tank -> HydroFixx -> Regumat S/M -> PICV -->
          <path class="hydraulic-flow-hot" d="M156 184 H192 V234 H218" fill="none" stroke="url(#chHot)" stroke-width="3.2" stroke-linecap="round"/>
          <path class="hydraulic-flow-cold" d="M218 252 H182 V222 H156" fill="none" stroke="url(#chCold)" stroke-width="3.2" stroke-linecap="round"/>
          <path class="hydraulic-flow-hot" d="M232 218 V166 M232 84 V56 H494 V114" fill="none" stroke="url(#chHot)" stroke-width="3" stroke-linecap="round"/>
          <path class="hydraulic-flow-cold" d="M258 166 V218 M382 166 V218" fill="none" stroke="url(#chCold)" stroke-width="3" stroke-linecap="round"/>
          <path class="hydraulic-flow-hot" d="M356 218 V166 M356 84 V56" fill="none" stroke="url(#chHot)" stroke-width="3" stroke-linecap="round"/>
          <path class="hydraulic-flow-cold" d="M518 128 H566 V252 H412" fill="none" stroke="url(#chCold)" stroke-width="3" stroke-linecap="round"/>
        </svg>`
    }
  ];
  return ['chaufferie','surface'].map(id=>{
    const system=allSystems.find(s=>s.id===id);
    const parts=system.hotspots.map(({id,short:title,role})=>{
      const p=byId.get(id);
      if(!p)throw Error('Missing circuit product: '+id);
      const list=p.variants.filter(v=>v.status!=='needs-review');
      const titles={materials:'Matière',dimensions:'Dimensions',connections:'Raccordement'};
      const specs=Object.keys(Object.assign({},...list.map(v=>v.attributes))).map(key=>{
        const vals=[...new Set(list.flatMap(v=>v.attributes?.[key]||[]))];
        return [titles[key]||key,vals.slice(0,6).join(' · ')+(vals.length>6?' …':'')];
      });
      return {title,role,id,brand:p.brand,photo:p.imageFile,specs:specs.slice(0,3),refs:list.map(v=>v.reference),pdf:p.documents.find(d=>d.status==='family-matched')?.file};
    });
    return {svg:system.svg,parts};
  });
}

export function renderSchematicSection({products,onlySystem='chaufferie'}) {
  const circuits=JSON.stringify(hydraulicCircuits(products)).replaceAll('<','\\u003c');
  return `<section id="schema-systeme" class="hydraulic-section" aria-label="Schémas interactifs">
    <div class="wrap">
      <bismart-explorer data-system="${onlySystem}">
        <h2 slot="heading">Explorer les circuits<span>.</span></h2>
        <template>${explorerTemplate}</template>
        <script type="application/json" class="circuits">${circuits}</script>
        <noscript>Activez JavaScript pour explorer les circuits ou <a href="/catalogue/">consultez le catalogue</a>.</noscript>
      </bismart-explorer>
    </div>
  </section>`;
}

export function tradeHome({ cats, products, card, icon, partners, cta }) {
  const scenes = [
    ['bismart-salon-1080p50.webp','Stand Bismart au salon — présentation des équipements de régulation et de chauffage'],
    ['boiler-room.webp','Chaufferie avec collecteur de distribution'],
    ['plancher-villa.webp','Pose des tubes de plancher chauffant']
  ];
  const applications = [
    ['regulation','bis-vannes.webp'],
    ['chaufferie','catalogue-chaufferie.webp'],
    ['surface','plancher-villa.webp'],
    ['solaire','bis-solaire.webp']
  ].map(([id,photo]) => `
    <a class="domain domain-${id}" href="/solutions/${id}/">
      <img src="/assets/${photo}" alt="" loading="lazy">
      <h3>${cats[id].short}</h3>
      <span aria-hidden="true">↗</span>
    </a>`).join('');

  const byId = new Map(products.map(p => [p.id, p]));
  const pickList = (ids, fallbackCat) => {
    const picked = ids.map(id => byId.get(id)).filter(Boolean);
    if (picked.length < 4 && fallbackCat) {
      for (const p of products) {
        if (p.category === fallbackCat && !picked.includes(p)) picked.push(p);
        if (picked.length === 4) break;
      }
    }
    return picked.slice(0, 4);
  };
  const showcaseTabs = [
    { id: 'phares', label: 'Phares', href: '/catalogue/', ctaLabel: `Catalogue complet (${products.length})`, items: pickList(['cocon-qtz', 'robinet-dequilibrage-hydrocontrol-vtr', 'regumat-s-130-stations-pour-circuits-de-chauffage-direct', 'regufloor-stations-de-regulation-pour-surfaces-chauffantes']) },
    { id: 'surface', label: 'Surface chauffante', href: '/catalogue/?categorie=surface', ctaLabel: `Voir toute la surface chauffante (${products.filter(p => p.category === 'surface').length})`, items: pickList(['copert-et-copex-tubes-plastiques', 'cofloor-systeme-de-dalle-a-plots', 'regufloor-stations-de-regulation-pour-surfaces-chauffantes', 'unibox-e-rtl-regulation-de-la-temperature-de-retour'], 'surface') },
    { id: 'chaufferie', label: 'Local chaufferie', href: '/catalogue/?categorie=chaufferie', ctaLabel: `Voir tout le local chaufferie (${products.filter(p => p.category === 'chaufferie').length})`, items: pickList(['regumat-s-130-stations-pour-circuits-de-chauffage-direct', 'regumat-m-130-stations-pour-circuits-de-chauffage-melange', 'hydrofixx-combinaisons-echangeur-hydraulique-bloc-de-repartition', 'regumat-blocs-de-repartition'], 'chaufferie') },
    { id: 'regulation', label: 'Régulation', href: '/catalogue/?categorie=regulation', ctaLabel: `Voir toute la régulation (${products.filter(p => p.category === 'regulation').length})`, items: pickList(['cocon-qtz', 'pettinaroli-91', 'robinet-dequilibrage-hydrocontrol-vtr', 'hydromat-dtr'], 'regulation') },
    { id: 'solaire', label: 'Solaire thermique', href: '/catalogue/?categorie=solaire', ctaLabel: `Voir tout le solaire thermique (${products.filter(p => p.category === 'solaire').length})`, items: pickList(['ballon-e-c-s', 'capteur-solaire', 'regusol', 'hydrocontrol-str'], 'solaire') }
  ];

  const renderHomePartner = (partner, duplicate) => {
    const count = products.filter(p => p.brand === partner.name).length;
    const visual = partner.logo
      ? `<img src="/assets/${partner.logo}" alt="${duplicate ? '' : partner.name}" width="150" height="40" loading="lazy">`
      : `<span class="hm-partner-wordmark">${partner.name}</span>`;
    const inner = `
      ${visual}
      <strong>${partner.name}</strong>
      <span><span class="st-country-flag flag-${partner.flag}" aria-hidden="true"></span> ${partner.country} · ${partner.meta}</span>
      ${count ? `<b>${count} gammes au catalogue →</b>` : '<small>Sur consultation</small>'}`;
    return `<li${duplicate ? ' aria-hidden="true"' : ''}>${count
      ? `<a class="st-partner-box" href="/catalogue/?marque=${encodeURIComponent(partner.name)}" aria-label="Voir le catalogue ${partner.name}"${duplicate ? ' tabindex="-1"' : ''}>${inner}</a>`
      : `<a class="st-partner-box" href="/contact/#quote-form" aria-label="${partner.name} — Demander un devis" title="${partner.name} sur consultation · Demander un devis">${inner}</a>`}</li>`;
  };

  return `
    <section class="intro-bis" aria-label="Solutions thermiques">
      <div class="bis-photos">
        ${scenes.map(([src,alt],i)=>`<img src="/assets/${src}" alt="${alt}" ${i?'hidden':'fetchpriority="high"'}>`).join('')}
        <video class="bis-film" muted loop playsinline preload="none" aria-hidden="true">
          <source src="/assets/bismart-loop-mobile.mp4" media="(max-width: 760px)" type="video/mp4">
          <source src="/assets/bismart-loop-1440.mp4" media="(max-width: 1599px)" type="video/mp4">
          <source src="/assets/bismart-loop-hd.mp4" type="video/mp4">
        </video>
      </div>
      <div class="wrap bis-stage">
        <div class="bis-copy">
          <p class="bis-kicker">Génie thermique &nbsp;/&nbsp; Tunisie</p>
          <h1>La maîtrise du débit.<br><em>La précision du confort.</em></h1>
          <p>Régulation hydraulique, équilibrage et chauffage en Tunisie.</p>
          <div class="bis-actions">
            <a href="#expertises">Nos solutions <span aria-hidden="true">→</span></a>
            <a href="/contact/#quote-form">Étudier mon projet</a>
          </div>
        </div>
        <div class="bis-gallery">
          <span class="sr-only" aria-live="polite">${scenes[0][1]}</span>
          <button type="button" class="bis-watch" aria-haspopup="dialog" aria-controls="bis-screen" aria-label="Voir le film avec le son en plein écran">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1.5 14 8 3 14.5Z"/></svg>
            Voir le film <time datetime="PT41S">0:41</time>
          </button>
          <button type="button" class="bis-play" aria-label="Lire la vidéo d’arrière-plan" hidden></button>
          <button type="button" aria-label="Photo précédente">‹</button>
          <button type="button" aria-label="Photo suivante">›</button>
        </div>
      </div>
    </section>
    <dialog id="bis-screen" aria-label="Qui est Bismart ?">
      <video controls playsinline preload="none" data-src="/assets/bismart-film.mp4" aria-label="Qui est Bismart ?"></video>
      <button type="button" aria-label="Fermer le film" autofocus>×</button>
    </dialog>
    <div class="bis-tools">
      <form class="wrap bis-search" action="/catalogue/" role="search">
        <label class="sr-only" for="quick-reference">Rechercher dans le catalogue</label>
        <div>${icon('search')}<input id="quick-reference" type="search" name="recherche" placeholder="Produit, réf. ou DN" autocomplete="off"><button aria-label="Rechercher"><span>Rechercher</span><b aria-hidden="true">→</b></button></div>
      </form>
    </div>
    <ul class="wrap bis-brands" aria-label="Nos marques">
      ${homePartnerData.map(p => renderHomePartner(p, false)).join('')}
    </ul>
    <section class="application-section wrap" id="expertises">
      <div class="trade-heading">
        <div><span class="st-eyebrow">Nos solutions</span><h2>Nos domaines d’expertise</h2></div>
        <a class="text-link" href="/solutions/">Toutes les solutions ↗</a>
      </div>
      <div class="domains">${applications}</div>
    </section>
    <section class="circuit-band">
      <div class="wrap circuit-inner">
        <div>
          <span class="st-eyebrow light">Schéma interactif</span>
          <h2>Explorez le circuit hydraulique.</h2>
          <a class="btn" href="#schema-systeme">Explorer le schéma ↗</a>
        </div>
        <div class="circuit-map">
          <svg viewBox="0 0 660 200" fill="none" stroke="#e3eaf0" stroke-width="2" aria-hidden="true">
            <g stroke="#ffffff35" stroke-width="1" stroke-dasharray="4 5">
              <circle cx="95" cy="105" r="87"/><circle cx="395" cy="100" r="90"/>
              <path d="M0 88H660M0 153H660M94 4V198M395 0V200M575 0V200"/>
            </g>
            <path stroke="#ff694b" stroke-width="5" d="M143 88H556"/>
            <path stroke="#36a8ed" stroke-width="5" d="M556 153H143"/>
            <path stroke="#ff694b" stroke-width="4" d="m191 81 10 7-10 7m289-14 10 7-10 7"/>
            <path stroke="#36a8ed" stroke-width="4" d="m310 146-10 7 10 7m160-14-10 7 10 7"/>
            <g fill="#101820">
              <rect x="46" y="34" width="97" height="143" rx="10"/>
              <path d="M81 34V17h27v17M46 138h97M56 46h77v80H56zM78 177v10m32-10v10"/>
              <circle cx="94" cy="157" r="6"/>
              <path d="M94 68c3 13-14 14-12 28s25 15 25-1c0-9-6-19-13-27Z"/>
              <circle cx="250" cy="88" r="19"/><path d="M241 74v28l24-14Z"/>
              <path d="M370 74v28l50-28v28Z M395 88V60"/>
              <rect x="375" y="31" width="40" height="29" rx="6"/>
              <path d="M375 49h40M358 77v22m74-22v22M546 77v22m0 43v22"/>
              ${Array.from({length:7},(_,i)=>`<rect x="${556+13*i}" y="64" width="12" height="110" rx="5"/>`).join('')}
            </g>
          </svg>
          ${['Station de chauffage','Vanne de régulation','Circuit mélangé'].map((name,i)=>`<a href="#schema-systeme" data-part="${[1,4,2][i]}" aria-label="${name}" title="${name}">${i+1}</a>`).join('')}
        </div>
      </div>
    </section>
    ${renderSchematicSection({ products, icon })}

    <section class="featured-section" data-showcase data-reveal><div class="wrap">
      <div class="showcase-head">
        <div>
          
          <h2>Produits phares</h2>
          <span class="st-bar" aria-hidden="true"></span>
        </div>
        <a class="text-link showcase-all-link" href="/catalogue/" data-showcase-cta>Catalogue complet (${products.length})</a>
      </div>
      <div class="showcase-tabs" role="tablist" aria-label="Filtrer la sélection par univers">
        ${showcaseTabs.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-showcase-tab="${t.id}" data-showcase-href="${t.href}" data-showcase-label="${t.ctaLabel}">${t.label}</button>`).join('')}
      </div>
      ${showcaseTabs.map((t, i) => `<div class="featured-products featured-four showcase-panel" role="tabpanel" data-showcase-panel="${t.id}"${i === 0 ? '' : ' hidden'}>${t.items.map(p => card(p)).join('')}</div>`).join('')}
    </div></section>

    <section class="trade-doc-callout hm-doc-callout" data-reveal>
      <div class="st-cta-dots" aria-hidden="true"></div>
      <div class="wrap">
        <div>
          <span class="st-eyebrow light">Bibliothèque fabricant</span>
          <h2>Documentation technique</h2>
          <p>Consultez les fiches PDF par application ou retrouvez instantanément un document à partir d’une référence fabricant.</p>
        </div>
        <a class="st-pill-btn ghost" href="/documentation/"><span class="st-dash"></span><span>Accéder aux fiches PDF</span></a>
      </div>
    </section>

    <section class="section tv-strip-section" data-reveal>
      <div class="wrap">
        <div class="trade-heading">
          <div>
            <span class="st-eyebrow">Bismart TV · Témoignages &amp; chantiers</span>
            <h2>Ils parlent de nos installations.</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <a class="text-link" href="/bismart-tv/">Ouvrir Bismart TV →</a>
        </div>
        <div class="tv-grid tv-grid-three" data-reveal-stagger>
          ${bismartVideos.map(v => renderVideoCard(v, icon, false)).join('')}
        </div>
      </div>
    </section>

    <section class="trade-about" data-reveal>
      <div class="wrap trade-about-grid">
        <div class="trade-about-media">
          <img src="/assets/showroom-bismart.webp" alt="Façade et showroom Bismart au 32 Avenue Habib Bourguiba, Nouvelle Ariana" width="912" height="686" loading="lazy">
          <div class="trade-showroom-badge">
            ${icon('pin')}
            <span><strong>Showroom Bismart</strong> · 32 Av. Habib Bourguiba, Nouvelle Ariana</span>
          </div>
        </div>
        <div class="trade-about-copy">
          <span class="st-eyebrow">Showroom &amp; expertise locale</span>
          <h2>Un conseil technique pour équilibrer vos réseaux de chauffage.</h2>
          <span class="st-bar" aria-hidden="true"></span>
          <p>Depuis notre agence de <strong>Nouvelle Ariana</strong>, Bismart accompagne les installateurs, bureaux d’études et maîtres d’ouvrage dans le choix d’équipements européens fiables pour le chauffage, la régulation hydraulique et le solaire thermique.</p>
          <ul class="st-checks">
            <li><span class="chk hot">✓</span><span>Catalogue technique vérifié avec filtres DN, PN, matières et fiches PDF</span></li>
            <li><span class="chk cold">✓</span><span>Devis préparé en ligne par e-mail ou envoyé directement sur WhatsApp</span></li>
          </ul>
          <div class="trade-about-actions">
            <a class="st-pill-btn solid" href="/contact/#quote-form"><span class="st-dash"></span><span>Demander un devis</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite échanger avec votre équipe technique.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a>
            <a class="text-link" href="/a-propos/">Découvrir notre expertise</a>
          </div>
        </div>
      </div>
    </section>
    <section class="hm-partners-section" data-reveal>
      <div class="wrap">
        <div class="st-cta-card hm-cta-card">
          <div class="st-cta-dots" aria-hidden="true"></div>
          <svg class="st-cta-rings" viewBox="0 0 200 200" aria-hidden="true">
            <circle class="hydraulic-flow-slow-hot" cx="100" cy="100" fill="none" r="70" stroke="#e26921" stroke-width="3"/>
            <circle class="hydraulic-flow-slow-cold" cx="100" cy="100" fill="none" r="86" stroke="#0088cc" stroke-width="2.5"/>
          </svg>
          <div class="st-cta-inner">
            <div class="st-cta-copy">
              <span class="st-cta-loc">${icon('pin')}<span>Showroom &amp; Conseil Technique · 32 Av. Habib Bourguiba, Nouvelle Ariana</span></span>
              <h2>Votre projet commence ici.</h2>
              <p>Une référence à vérifier, un circuit à dimensionner ou un devis rapide ? Échangez directement avec notre équipe par formulaire, téléphone ou WhatsApp.</p>
            </div>
            <div class="st-cta-btns">
              <a class="st-pill-btn solid" href="/contact/#quote-form"><span class="st-dash"></span><span>Demander un devis</span></a>
              <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite un conseil ou un devis pour mon projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
              <a class="st-pill-btn dark-outline" href="tel:+21671718323">${icon('phone')}<span>+216 71 718 323</span></a>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

const bismartVideos = [
  {
    id: 'F3GDWVOolgY',
    tag: 'Témoignage Promoteur',
    title: 'Résidence l’Apogée — M. Bargaoui Abdellatif',
    subtitle: 'Manager BARGAOUI Promotion Immobilière',
    desc: 'Retour d’expérience d’un promoteur immobilier sur l’accompagnement Bismart et le confort des solutions installées à la Résidence l’Apogée.',
    thumb: '/assets/tv-apogee.webp',
    link: '/solutions/surface/',
    linkLabel: 'Solution plancher chauffant'
  },
  {
    id: 'uKnqXx_AkMo',
    tag: 'Témoignage Architecte',
    title: 'Ayadi Bilel, architecte',
    subtitle: 'Architecture & confort thermique intégré',
    desc: 'Échange avec l’architecte Ayadi Bilel autour de l’intégration discrète et performante des systèmes thermiques Bismart dans les projets résidentiels.',
    thumb: '/assets/tv-ayadi.webp',
    link: '/solutions/',
    linkLabel: 'Nos solutions thermiques'
  },
  {
    id: 'xIhco3cZbEk',
    tag: 'Chantier Terrain',
    title: 'Installation de chauffage par le sol',
    subtitle: 'Mise en œuvre sur dalle à plots',
    desc: 'Immersion sur chantier : découvrez la pose des circuits de chauffage de surface Bismart étape par étape.',
    thumb: '/assets/tv-plancher.webp',
    link: '/solutions/surface/#estimateur-plancher',
    linkLabel: 'Estimer mon plancher chauffant'
  }
];

function renderVideoCard(v, icon, featured = false) {
  return `
    <article class="tv-card${featured ? ' tv-card-featured' : ''}">
      <div class="tv-player" data-yt-player="${v.id}" data-yt-title="${v.title}">
        <img src="${v.thumb}" alt="${v.title}" width="960" height="540" loading="${featured ? 'eager' : 'lazy'}">
        <button type="button" class="tv-play-btn" data-yt-trigger aria-label="Lancer la vidéo : ${v.title}">
          <span class="tv-play-circle">${icon('play')}</span>
          <span class="tv-play-label">Lire la vidéo</span>
        </button>
        <span class="tv-tag">${v.tag}</span>
      </div>
      <div class="tv-card-body">
        <span class="tv-sub">${v.subtitle}</span>
        <h3>${v.title}</h3>
        <p>${v.desc}</p>
        <div class="tv-card-foot">
          <a class="text-link" href="${v.link}">${v.linkLabel} →</a>
          <a class="tv-yt-link" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">YouTube ↗</a>
        </div>
      </div>
    </article>`;
}

const BISMART_LAT = '36.849030';
const BISMART_LNG = '10.183219';
const BISMART_MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${BISMART_LAT},${BISMART_LNG}`;
const BISMART_MAPS_EMBED = `https://maps.google.com/maps?q=${BISMART_LAT},${BISMART_LNG}&z=16&hl=fr&output=embed`;

export function contactPage({ icon, breadcrumb, faq }) {
  return `
    ${pageHero('contact', breadcrumb([['Contact & devis']]),
      'Parlons de votre<br><span>projet.</span>',
      'Une référence à confirmer ou un devis à préparer ? Contactez notre équipe à Nouvelle Ariana.',
      `<div class="sol-hero-actions">
            <a class="st-pill-btn solid" href="#quote-form"><span class="st-dash"></span><span>Préparer mon devis</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite un conseil technique ou un devis pour mon projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
            <a class="st-pill-btn ghost" href="#localisation-bismart"><span class="st-dash"></span><span>Voir la carte</span></a>
          </div><div class="field-count"><a href="${BISMART_MAPS_LINK}" target="_blank" rel="noopener">32 av. Habib Bourguiba · Itinéraire ↗</a></div>`)}

    <section class="ct-channels-strip">
      <div class="wrap ct-channels-grid">
        <a class="ct-channel-card ct-ch-wa" href="${waHref('Bonjour Bismart, je souhaite un conseil ou un devis.')}" target="_blank" rel="noopener">
          <span class="ct-ch-icon">${waIcon}</span>
          <div>
            <span class="ct-ch-kicker">Réponse rapide chantier</span>
            <strong>WhatsApp · +216 92 444 736</strong>
            <p>Envoyez une photo, une référence ou votre sélection catalogue.</p>
          </div>
        </a>
        <a class="ct-channel-card" href="tel:+21671718323">
          <span class="ct-ch-icon">${icon('phone')}</span>
          <div>
            <span class="ct-ch-kicker">Appel direct agence</span>
            <strong>+216 71 718 323</strong>
            <p>Ligne fixe et mobile (+216 92 444 736) pour vos urgences techniques.</p>
          </div>
        </a>
        <div class="ct-channel-card">
          <span class="ct-ch-icon">${icon('mail')}</span>
          <div>
            <span class="ct-ch-kicker">E-mails dédiés</span>
            <strong><a href="mailto:commercial@bismart.tn">commercial@bismart.tn</a></strong>
            <p>Conseil technique : <a href="mailto:technique@bismart.tn">technique@bismart.tn</a></p>
          </div>
        </div>
      </div>
    </section>

    <section class="contact-section ct-workspace">
      <div class="wrap ct-focus-wrap">
        <form class="quote-form ct-quote-card" id="quote-form">
          <div class="ct-form-head">
            <h2>Demander un devis</h2>
            <p class="form-intro">Ajoutez un produit ou décrivez votre projet, puis choisissez comment nous contacter.</p>
          </div>
          <div class="selection-box ct-selection-box">
            <div class="selection-box-head">
              <h3>Mes produits</h3>
            </div>

            <div class="ct-quick-add">
              <label for="contact-quick-add" class="sr-only">Ajouter rapidement un produit ou une référence</label>
              ${icon('search')}
              <input id="contact-quick-add" type="search" placeholder="Rechercher un produit ou une référence…" autocomplete="off">
              <div class="ct-quick-results" id="contact-quick-results" hidden role="listbox" aria-label="Suggestions catalogue"></div>
            </div>

            <ul class="selected-list ct-selected-list" id="selected-products"></ul>
            <p class="empty-selection" hidden></p>
          </div>
          <div class="field full">
            <label for="message">Votre projet <span id="message-hint"></span></label>
            <textarea id="message" name="message" rows="2" maxlength="5000" aria-describedby="message-error" placeholder="Ex. Je souhaite équiper une villa de 120 m² à Ariana en plancher chauffant."></textarea>
            <p class="ct-field-error" id="message-error" role="alert" hidden>Ajoutez un produit ou indiquez ce dont vous avez besoin.</p>
          </div>
          <details class="quote-extras">
            <summary>Coordonnées et précisions <span>(facultatif)</span></summary>
            <div class="ct-chip-group">
            <span class="ct-chip-label">Vous êtes</span>
            <input type="hidden" id="profile" name="profile" value="">
            <div class="ct-pills" role="group" aria-label="Votre profil professionnel">
              <button type="button" data-profile-chip="Installateur / Plombier" aria-pressed="false">Installateur / Plombier</button>
              <button type="button" data-profile-chip="Bureau d’études / Architecte" aria-pressed="false">Bureau d’études / Architecte</button>
              <button type="button" data-profile-chip="Promoteur immobilier" aria-pressed="false">Promoteur immobilier</button>
              <button type="button" data-profile-chip="Particulier / Maître d’ouvrage" aria-pressed="false">Particulier</button>
            </div>
          </div>

          <div class="ct-chip-group" id="need-group">
            <span class="ct-chip-label">Solution recherchée</span>
            <select id="need" name="need" class="sr-only" tabindex="-1" aria-hidden="true"><option value="">Choisir une solution</option><option value="surface">Surface chauffante</option><option value="chaufferie">Local chaufferie</option><option value="regulation">Régulation & équilibrage</option><option value="solaire">Solaire thermique</option><option value="autre">Projet global / autre demande</option></select>
            <div class="ct-pills" role="group" aria-label="Choisir une solution">
              <button type="button" data-need-chip="surface" aria-pressed="false">Surface chauffante</button>
              <button type="button" data-need-chip="chaufferie" aria-pressed="false">Local chaufferie</button>
              <button type="button" data-need-chip="regulation" aria-pressed="false">Régulation &amp; équilibrage</button>
              <button type="button" data-need-chip="solaire" aria-pressed="false">Solaire thermique</button>
              <button type="button" data-need-chip="autre" aria-pressed="false">Projet global / autre</button>
            </div>
            <p class="ct-field-error" id="need-error" role="alert" hidden>Veuillez sélectionner une solution recherchée.</p>
          </div>

          

          <div class="form-grid">
            <div class="field"><label for="name">Nom et prénom</label><input id="name" name="name" autocomplete="name" maxlength="120" placeholder="Ex. Ahmed Ben Ali"></div>
            <div class="field"><label for="company">Entreprise / Cabinet <span>(facultatif)</span></label><input id="company" name="company" autocomplete="organization" maxlength="160" placeholder="Nom de votre société ou bureau d’études"></div>
            <div class="field"><label for="phone">Téléphone / WhatsApp</label><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="+216 …"></div>
            <div class="field"><label for="email">Adresse e-mail</label><input id="email" name="email" type="email" autocomplete="email" maxlength="180" placeholder="nom@entreprise.tn"></div>
            
            <div class="field full"><label for="location">Ville / Gouvernorat <span>(facultatif)</span></label><input id="location" name="location" autocomplete="address-level2" maxlength="120" placeholder="Ex. Tunis, Ariana, Sousse, Sfax…"></div>
            
            </div>
          </details>
          <div class="quote-send">
            <button type="submit" value="whatsapp" class="st-pill-btn whatsapp">${waIcon}<span>Continuer sur WhatsApp</span></button>
            <button type="submit" value="email" class="st-pill-btn solid">${icon('mail')}<span>Continuer par e-mail</span></button>
          </div>
          <p class="quote-confirm">Vous pourrez vérifier votre message avant de confirmer l’envoi. <a href="/confidentialite/">Confidentialité</a></p>
          <button class="quote-review" type="submit" value="preview">Aperçu, copie et export PDF ou CSV</button>
          <div class="ct-estimator-hint">
            <span>Projet de plancher chauffant ?</span>
            <a class="text-link" href="/solutions/surface/#estimateur-plancher">Estimer rapidement vos longueurs de tube et boucles →</a>
          </div>

          <section class="email-preview ct-preview" id="email-preview" hidden tabindex="-1" aria-labelledby="email-preview-heading">
            <h3 id="email-preview-heading">Aperçu de votre demande</h3>
            <p>À <strong>commercial@bismart.tn</strong></p>
            <p id="quote-help" role="status"></p>
            <div class="quote-mail-options" role="group" aria-label="Choisir une messagerie">
              <a id="quote-gmail" target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path fill="#4285f4" d="M1 7v12a2 2 0 0 0 2 2h3V10z"/>
                  <path fill="#34a853" d="M23 7v12a2 2 0 0 1-2 2h-3V10z"/>
                  <path fill="#ea4335" d="M6 5.5 12 10l6-4.5v6L12 16l-6-4.5z"/>
                  <path fill="#c5221f" d="M1 7.75V6a2.6 2.6 0 0 1 4.16-2.08L6 4.55v6.95z"/>
                  <path fill="#fbbc04" d="M23 7.75V6a2.6 2.6 0 0 0-4.16-2.08L18 4.55v6.95z"/>
                </svg>Gmail ↗</a>
              <a id="quote-outlook" target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect x="6" y="2" width="15" height="18" rx="1.5" fill="#147ad6"/>
                  <path fill="#50c5fd" d="M13 6h8v9h-8z"/>
                  <path fill="#064a99" d="M5 10h18v10H5z"/>
                  <path fill="#2199ed" d="m23 10-9 6-9-6v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"/>
                  <rect x="1" y="6" width="13" height="13" rx="1.5" fill="#075abd"/>
                  <ellipse cx="7.5" cy="12.5" rx="3" ry="3.65" fill="none" stroke="white" stroke-width="1.7"/>
                </svg>Outlook.com ↗</a>
              <a id="open-email" href="mailto:commercial@bismart.tn">${icon('mail')}Application e-mail</a>
              <button id="copy-email" type="button">${icon('copy')}Copier le message</button>
            </div>
            <pre id="email-body"></pre>
            <div class="actions">
              <a class="st-pill-btn whatsapp" id="open-whatsapp" href="${waHref('Bonjour Bismart')}" target="_blank" rel="noopener">${waIcon}<span>Envoyer sur WhatsApp</span></a>
              <button class="btn secondary small" type="button" data-quote-print>Imprimer / PDF</button>
              <button class="btn secondary small" type="button" data-quote-csv>Export CSV</button>
              <button class="btn secondary small" id="download-email" type="button">Télécharger (.txt)</button>
            </div>
          </section>
        </form>
      </div>
    </section>

    <section class="section st-bg-cad ct-visit-section" id="localisation-bismart" data-reveal>
      <div class="wrap">
        <div class="trade-heading">
          <div>
            <span class="st-eyebrow">Showroom &amp; Accès</span>
            <h2>Nous rendre visite à Nouvelle Ariana</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <a class="text-link" href="${BISMART_MAPS_LINK}" target="_blank" rel="noopener">Ouvrir dans Google Maps ↗</a>
        </div>

        <div class="ct-visit-grid">
          <div class="ct-visit-info">
            <figure class="ct-showroom-photo">
              <img src="/assets/showroom-bismart.webp" alt="Façade et showroom Bismart au 32 Avenue Habib Bourguiba, Nouvelle Ariana" width="912" height="686" loading="lazy">
              <figcaption>${icon('pin')}<span>32 Av. Habib Bourguiba · Nouvelle Ariana 2080, Tunisie</span></figcaption>
            </figure>
            <div class="ct-visit-copy">
              <div class="ct-visit-details">
                <div><small>Adresse</small><strong>32 Avenue Habib Bourguiba, Nouvelle Ariana 2080</strong></div>
                <div><small>Téléphones</small><strong><a href="tel:+21671718323">+216 71 718 323</a> · <a href="tel:+21692444736">+216 92 444 736</a></strong></div>
                <div><small>Coordonnées GPS</small><strong>${BISMART_LAT}° N, ${BISMART_LNG}° E</strong></div>
              </div>
              <div class="ct-visit-actions">
                <a class="st-pill-btn solid" href="${BISMART_MAPS_LINK}" target="_blank" rel="noopener"><span class="st-dash"></span><span>Ouvrir l’itinéraire</span></a>
                <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite passer au showroom à Nouvelle Ariana.')}" target="_blank" rel="noopener">${waIcon}<span>Prévenir sur WhatsApp</span></a>
              </div>
            </div>
          </div>

          <div class="ct-map-box ct-map-wide" data-map-embed="${BISMART_MAPS_EMBED}">
            <div class="ct-map-placeholder">
              <div class="ct-map-coords">
                <span class="st-ping-dot"></span>
                <span>GPS exact : ${BISMART_LAT}° N, ${BISMART_LNG}° E</span>
              </div>
              <p><strong>Showroom Bismart · Nouvelle Ariana</strong><br>32 Avenue Habib Bourguiba, 2080 Ariana, Tunisie</p>
              <div class="ct-map-btns">
                <button type="button" class="st-pill-btn solid" data-map-load><span class="st-dash"></span><span>Afficher la carte interactive</span></button>
                <a class="st-pill-btn dark-outline" href="${BISMART_MAPS_LINK}" target="_blank" rel="noopener">Ouvrir Google Maps ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    ${faq()}`;
}

export function bismartTvPage({ icon, breadcrumb, cta }) {
  const ytIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5 31.3 31.3 0 0 0 .5 12a31.3 31.3 0 0 0 .5 4.5 3 3 0 0 0 2.1 2.1C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1 31.3 31.3 0 0 0 .5-4.5 31.3 31.3 0 0 0-.5-4.5ZM9.7 15.1V8.9l5.5 3.1-5.5 3.1Z"/></svg>';
  return `
    ${pageHero('tv', breadcrumb([['Réalisations','/realisations/'],['Bismart TV']]),
      'Bismart <span>TV.</span>',
      'Visitez nos chantiers et écoutez les témoignages des architectes et promoteurs en Tunisie.',
      `<div class="sol-hero-actions">
            <a class="st-pill-btn tv-yt-btn" href="https://www.youtube.com/@bismarttn" target="_blank" rel="noopener">${ytIcon}<span>Voir la chaîne YouTube</span></a>
            <a class="st-pill-btn ghost" href="/realisations/"><span class="st-dash"></span><span>Galerie photos</span></a>
          </div>`)}

    <section class="section tv-page-section" data-reveal>
      <div class="wrap">
        <div class="trade-heading">
          <div>
            <span class="st-eyebrow">Témoignages &amp; installations</span>
            <h2>Nos vidéos sur le terrain</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <a class="text-link" href="https://www.youtube.com/@bismarttn" target="_blank" rel="noopener">Toutes les vidéos sur YouTube ↗</a>
        </div>
        <p class="tv-privacy-note">Cliquez sur une vidéo pour lancer la lecture directement dans la page (lecteur YouTube sans cookie avant lecture).</p>
        <div class="tv-grid" data-reveal-stagger>
          ${bismartVideos.map((v, i) => renderVideoCard(v, icon, i === 0)).join('')}
        </div>
      </div>
    </section>
    ${cta()}`;
}

export function solutionHero({ id, category, products, breadcrumb, icon, extraCta = '' }) {
  const titles = {
    regulation:'Régulation<br><span>hydraulique.</span>',
    surface:'Plancher<br><span>chauffant.</span>',
    chaufferie:'Local de<br><span>chaufferie.</span>',
    solaire:'Solaire<br><span>thermique.</span>'
  };
  const famCount = products.length;
  const refCount = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);
  const pdfCount = new Set(products.flatMap(p => (p.documents || []).filter(d => d.status === 'family-matched').map(d => d.file))).size;


  return `
    ${pageHero(id, breadcrumb([['Nos solutions','/solutions/'],[category.short]]),
      titles[id],
      category.desc,
      `<div class="sol-hero-actions">
            ${extraCta}
            <a class="st-pill-btn solid" href="/catalogue/?categorie=${id}"><span class="st-dash"></span><span>Voir les ${famCount} familles</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref(`Bonjour Bismart, je souhaite un conseil technique pour un projet en ${category.short}.`)}" target="_blank" rel="noopener">${waIcon}<span>Conseil WhatsApp</span></a>
          </div><div class="field-count">${refCount} références <span></span> <a href="/documentation/?categorie=${id}">${pdfCount} fiches PDF ↗</a></div>`)}`;
}

export function solutionsHubPage({ cats, products, breadcrumb, icon, approach, cta }) {
  const photos = {
    surface: '/assets/plancher-villa.webp',
    chaufferie: '/assets/boiler-room.webp',
    regulation: '/assets/regulation-hydraulique.webp',
    solaire: '/assets/solaire.jpg'
  };

  const cards = Object.entries(cats).map(([id, c], idx) => {
    const items = products.filter(p => p.category === id);
    const pdfCount = new Set(items.flatMap(p => (p.documents || []).filter(d => d.status === 'family-matched').map(d => d.file))).size;
    const brands = [...new Set(items.map(p => p.brand).filter(Boolean))];
    const highlights = items.slice(0, 3);
    return `
      <article class="sol-hub-card">
        <a class="sol-hub-media" href="/solutions/${id}/" aria-label="Explorer ${c.short}">
          <img src="${photos[id] || '/assets/' + c.image}" alt="${c.short}" width="640" height="380" loading="lazy">
          <div class="sol-hub-badges">
            <span class="sol-hub-num">0${idx + 1}</span>
            <span class="hm-app-count">${items.length} familles · ${pdfCount} PDF</span>
          </div>
        </a>
        <div class="sol-hub-body">
          <span class="hm-app-kicker">${c.kicker}</span>
          <h3><a href="/solutions/${id}/">${c.short}</a></h3>
          <p class="sol-hub-tagline">${c.title}</p>
          <p class="sol-hub-desc">${c.desc}</p>
          ${brands.length ? `<div class="sol-hub-brands">${brands.map(b => `<span>${b}</span>`).join('')}</div>` : ''}
          <div class="sol-hub-samples" aria-label="Exemples d’équipements">
            ${highlights.map(p => `<a href="/produits/${p.id}/">${p.name}</a>`).join('')}
          </div>
          <div class="sol-hub-actions">
            <a class="st-pill-btn solid" href="/solutions/${id}/"><span class="st-dash"></span><span>Explorer la solution</span></a>
            <a class="text-link" href="/catalogue/?categorie=${id}">Catalogue (${items.length}) →</a>
            ${id === 'surface' ? '<a class="sol-hub-est" href="/solutions/surface/#estimateur-plancher">Estimateur m² →</a>' : ''}
          </div>
        </div>
      </article>`;
  }).join('');

  return `
    ${pageHero('solutions', breadcrumb([['Nos solutions']]),
      'Nos solutions<br><span>thermiques.</span>',
      'Régulation hydraulique, plancher chauffant, chaufferie et solaire thermique pour vos installations.',
      `<div class="trade-quick-chips" aria-label="Accès rapide aux univers">
            
            ${Object.entries(cats).map(([id, c]) => `<a href="/solutions/${id}/">${c.short}</a>`).join('')}
          </div><div class="field-count"><a href="/solutions/surface/#estimateur-plancher">Estimer mon plancher chauffant →</a></div>`)}

    <section class="section sol-hub-section" data-reveal>
      <div class="wrap">
        <div class="trade-heading">
          <div>
            <span class="st-eyebrow">Choisir par application</span>
            <h2>Nos quatre univers de solutions</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <a class="text-link" href="/catalogue/">Tout le catalogue (${products.length})</a>
        </div>
        <div class="sol-hub-grid" data-reveal-stagger>${cards}</div>
      </div>
    </section>

    ${renderSchematicSection({ products, icon })}
    ${approach()}
    ${cta()}`;
}

export function technicalLibrary({ products, cats, escape, files, breadcrumb, icon, cta }) {
  const fmtSize = (bytes) => {
    if (!bytes) return 'PDF';
    if (bytes >= 1e6) return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(bytes / 1e6) + ' Mo';
    return Math.max(1, Math.round(bytes / 1024)) + ' Ko';
  };
  const imgSrc = (p) => String(p.imageFile).startsWith('/') ? p.imageFile : '/assets/' + encodeURIComponent(p.imageFile.split('/').pop());
  const externalIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5M10 14 19 5M19 14v5H5V5h5"/></svg>';
  const dlIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/></svg>';

  // Collect all unique family-matched PDFs per category (preserving primary datasheet order first)
  const allUniqueFiles = new Map();
  const topicEntries = [];
  for (const [id, category] of Object.entries(cats)) {
    const sheets = new Map();
    for (const product of products.filter(p => p.category === id)) {
      const famDocs = (product.documents || []).filter(d => d.status === 'family-matched');
      const ordered = [...famDocs].sort((a, b) => (b.file === product.datasheet ? 1 : 0) - (a.file === product.datasheet ? 1 : 0));
      for (const doc of ordered) {
        const entry = sheets.get(doc.file) || { url: doc.file, doc, members: [] };
        if (!entry.members.includes(product)) entry.members.push(product);
        sheets.set(doc.file, entry);
        if (!allUniqueFiles.has(doc.file)) allUniqueFiles.set(doc.file, { doc, brands: new Set() });
        if (product.brand) allUniqueFiles.get(doc.file).brands.add(product.brand);
      }
    }
    if (sheets.size) topicEntries.push([id, category, [...sheets.values()]]);
  }

  const totalDocs = allUniqueFiles.size;
  const brandCounts = new Map();
  for (const info of allUniqueFiles.values()) {
    for (const b of info.brands) brandCounts.set(b, (brandCounts.get(b) || 0) + 1);
  }
  const brands = [...brandCounts.entries()].sort((a, b) => b[1] - a[1]);

  const groups = topicEntries.map(([id, category, entries]) => {
    const rows = entries.map(({ url, doc, members }) => {
      const lead = members[0];
      const brand = [...new Set(members.map(p => p.brand).filter(Boolean))].join(' · ');
      const isCatalogueExtract = /catalogue/i.test(doc.name || '');
      const baseTitle = members.length === 1 ? lead.name : `${lead.name} et modèles associés`;
      const title = isCatalogueExtract ? `${baseTitle} — Extrait catalogue` : baseTitle;
      const validRefs = members.flatMap(p => p.variants.filter(v => v.status !== 'needs-review'));
      const dns = [...new Set(validRefs.flatMap(v => v.attributes?.DN || []))].sort((a, b) => Number(a) - Number(b));
      const pns = [...new Set(validRefs.flatMap(v => v.attributes?.PN || []))].sort((a, b) => Number(a) - Number(b));
      const terms = [
        title,
        doc.name,
        category.name,
        category.short,
        ...members.flatMap(p => [p.name, p.brand, p.model, p.series, ...p.variants.map(v => v.reference), ...p.variants.flatMap(v => (v.attributes?.DN || []).map(x => 'DN' + x + ' DN ' + x)), ...p.variants.flatMap(v => (v.attributes?.PN || []).map(x => 'PN' + x + ' PN ' + x))])
      ].filter(Boolean).join(' ');
      const sizeStr = fmtSize(files.get(url));
      const pageCount = Number(doc.pages) || 0;
      const specs = [];
      if (pageCount) specs.push(`${pageCount} page${pageCount > 1 ? 's' : ''}`);
      specs.push(`PDF · ${sizeStr}`);
      if (dns.length > 1) specs.push(`DN ${dns[0]}–${dns[dns.length - 1]}`);
      else if (dns.length === 1) specs.push(`DN ${dns[0]}`);
      if (pns.length) specs.push(`PN ${pns.join('/')}`);
      if (validRefs.length) specs.push(`${validRefs.length} réf.`);

      return `<article class="doc-card" data-document data-doc-brand-val="${escape(brand)}" data-doc-cat-val="${escape(id)}" data-terms="${escape(terms)}">
        <a class="doc-card-thumb" href="/produits/${lead.id}/" aria-label="Voir ${escape(lead.name)}">
          <img src="${imgSrc(lead)}" alt="${escape(lead.name)}" width="110" height="96" loading="lazy">
        </a>
        <div class="doc-card-body">
          <div class="doc-card-top">
            ${brand ? `<span class="doc-brand-pill">${escape(brand)}</span>` : ''}
            <span class="doc-cat-pill">${escape(category.short)}</span>
            ${isCatalogueExtract ? '<span class="doc-type-pill">Catalogue</span>' : '<span class="doc-type-pill">Fiche technique</span>'}
          </div>
          <h3>${escape(title)}</h3>
          <div class="doc-card-meta">${specs.map(s => `<span>${escape(s)}</span>`).join('')}</div>
          <div class="doc-card-products" aria-label="Produits concernés">${members.slice(0, 4).map(p => `<a href="/produits/${p.id}/">${escape(p.name)}</a>`).join('')}${members.length > 4 ? `<span class="doc-more-count">+${members.length - 4} autres</span>` : ''}</div>
        </div>
        <div class="doc-card-actions">
          <a class="doc-btn-open" href="${escape(url)}" target="_blank" rel="noopener" aria-label="Ouvrir le PDF dans un nouvel onglet : ${escape(title)}">${externalIcon}<span>Consulter</span></a>
          <a class="doc-btn-dl" href="${escape(url)}" download aria-label="Télécharger le PDF : ${escape(title)}">${dlIcon}<span>Télécharger</span></a>
        </div>
      </article>`;
    }).join('');
    return `<section class="sheet-group" id="docs-${id}" data-sheet-group="${id}">
      <div class="doc-group-head">
        <h2>${escape(category.name)}</h2>
        <span class="doc-group-count" data-group-count>${entries.length} document${entries.length > 1 ? 's' : ''}</span>
      </div>
      <div class="doc-cards-stack">${rows}</div>
    </section>`;
  }).join('');

  return `
    ${pageHero('documentation', breadcrumb([['Documentation']]),
      'Documentation<br><span>technique.</span>',
      'Recherchez une fiche fabricant par produit, marque, diamètre ou référence.',
      `<div class="doc-search-box">
            <label for="doc-search" class="sr-only">Rechercher une fiche technique</label>
            ${icon('search')}
            <input id="doc-search" type="search" placeholder="Produit, marque, référence ou DN…" autocomplete="off">
            <button type="button" id="doc-search-clear" class="doc-search-clear" hidden aria-label="Effacer la recherche">×</button>
          </div>
          <div class="doc-examples" aria-label="Exemples de recherche">
            <span>Exemples :</span>
            ${['Cocon QTZ', 'Regumat', 'Cofloor', 'EvoPICV 91', 'Cordivari', '1060208'].map(ex => `<button type="button" data-doc-example="${ex}">${ex}</button>`).join('')}
          </div>
        <div class="field-count">${totalDocs} fiches PDF <span></span> <a href="/catalogue/">Voir le catalogue ↗</a></div>`)}

    <section class="wrap doc-workspace">
      <div class="doc-brand-bar" role="group" aria-label="Filtrer par marque">
        <button type="button" data-doc-brand="" aria-pressed="true">Toutes les marques <b>${totalDocs}</b></button>
        ${brands.map(([b, c]) => `<button type="button" data-doc-brand="${escape(b)}" aria-pressed="false">${escape(b)} <b>${c}</b></button>`).join('')}
      </div>

      <div class="library-grid doc-library-grid">
        <aside class="library-aside doc-aside">
          <h2>Par application</h2>
          <nav class="doc-cat-nav" aria-label="Filtrer par application">
            <button type="button" data-doc-cat="" aria-pressed="true"><span>Toutes les applications</span><b>${totalDocs}</b></button>
            ${topicEntries.map(([id, c, entries]) => `<button type="button" data-doc-cat="${id}" aria-pressed="false"><span>${escape(c.short)}</span><b>${entries.length}</b></button>`).join('')}
          </nav>

          <div class="doc-support-card">
            <span class="st-eyebrow light">Support Ingénierie</span>
            <h3>Une fiche ou un schéma introuvable ?</h3>
            <p>Notre équipe technique à Nouvelle Ariana vous transmet la documentation complémentaire ou vous aide à choisir la bonne référence.</p>
            <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je recherche une fiche technique ou un schéma hydraulique.')}" target="_blank" rel="noopener">${waIcon}<span>Demander sur WhatsApp</span></a>
            <a class="doc-support-mail" href="mailto:technique@bismart.tn">${icon('mail')}<span>technique@bismart.tn</span></a>
          </div>
        </aside>

        <div class="library-list doc-main">
          <div class="doc-status-bar">
            <p role="status" aria-live="polite" id="doc-count"><strong>${totalDocs}</strong> documents disponibles</p>
            <button type="button" id="doc-reset-all" class="doc-reset-btn" hidden>Réinitialiser les filtres</button>
          </div>
          ${groups}
          <div id="doc-empty" class="doc-empty-card" hidden>
            <h3>Aucune fiche technique trouvée</h3>
            <p>Essayez un autre mot-clé, retirez un filtre ou demandez directement le document à notre équipe technique.</p>
            <div class="doc-empty-actions">
              <button type="button" class="btn secondary" id="doc-empty-reset">Effacer les filtres</button>
              <a class="btn btn-whatsapp" href="${waHref('Bonjour Bismart, je cherche une fiche technique qui n’apparaît pas sur le site.')}" target="_blank" rel="noopener">${waIcon}<span>Demander sur WhatsApp</span></a>
              <a class="text-link" href="mailto:technique@bismart.tn">technique@bismart.tn</a>
            </div>
          </div>
        </div>
      </div>
    </section>
    ${cta()}`;
}

export function aboutPage({ cats, icon, products, breadcrumb }) {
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
    { href: '/solutions/surface/', img: 'plancher-villa.webp', ic: 'grid', tag: 'Diffusion douce', title: 'Surface chauffante', desc: 'Planchers chauffants basse température et confort thermique invisible.' },
    { href: '/solutions/chaufferie/', img: 'boiler-room.webp', ic: 'pump', tag: 'Production collective', title: 'Local chaufferie', desc: 'Groupes de pompage, collecteurs acier inox et bouteilles de découplage.' },
    { href: '/solutions/regulation/', img: 'regulation-hydraulique.webp', ic: 'tune', tag: 'Hydraulique fine', title: 'Régulation & équilibrage', desc: 'Vannes thermostatiques motorisées et équilibrage dynamique Oventrop.' },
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
    { ic: 'thermo', img: 'plancher-villa.webp', title: 'Votre confort', text: 'Température homogène, acoustique silencieuse et régulation millimétrée au quotidien pour les occupants.' },
    { ic: 'shield', img: 'hero-heating.webp', title: 'Fiabilité', text: 'Composants européens certifiés aux normes les plus rigoureuses (DIN, EN, CE) pour une longévité éprouvée.' },
    { ic: 'leaf', img: 'solaire.jpg', title: 'Impact vert', text: 'Maîtrise rigoureuse des consommations énergétiques et valorisation maximale des apports solaires.' },
    { ic: 'trend', img: 'regulation-hydraulique.webp', title: 'Efficacité', text: 'Rendements hydrauliques optimaux, équilibrage précis et pertes de charge maîtrisées sur chaque circuit.' },
    { ic: 'support', img: 'boiler-room.webp', title: 'Orientation client', text: 'Accompagnement de l’étude thermique initiale jusqu’à la mise en service et au suivi sur chantier.' }
  ];

  const steps = [
    { num: 'Étape 01', sub: 'Départ thermique', title: 'Écoute', ic: 'ear', cls: 'step-hot', text: 'Analyse approfondie du cahier des charges, de l’enveloppe du bâtiment et des contraintes architecturales.' },
    { num: 'Étape 02', sub: 'Calcul des débits ΔT', title: 'Étude', ic: 'calc', cls: 'step-white-hot', text: 'Dimensionnement précis des débits, puissances thermiques et sélection optimale des gammes hydrauliques.' },
    { num: 'Étape 03', sub: 'Spécifications & fiches', title: 'Références', ic: 'doc', cls: 'step-slate', text: 'Remise des fiches techniques détaillées, schémas hydrauliques et documentations normatives.' },
    { num: 'Étape 04', sub: 'Partenaires Européens', title: 'Partenaires', ic: 'partner', cls: 'step-white-cold', text: 'Équipements reconnus d’Oventrop, Cordivari, Cosmosolar et Viessmann sélectionnés pour votre projet.' },
    { num: 'Étape 05', sub: 'Contrôle & Épreuve', title: 'Chantier', ic: 'wrench', cls: 'step-dark-cold', text: 'Suivi technique sur site, assistance à la mise en œuvre et réactivité directe depuis Nouvelle Ariana.' }
  ];

  const partnerCards = homePartnerData;

  const renderPartner = (partner, duplicate) => {
    const { name, country, flag, meta, logo } = partner;
    const hasProducts = products.some(product => product.brand === name);
    const visual = logo
      ? `<img src="/assets/${logo}" alt="" width="150" height="40" loading="lazy">`
      : `<span class="hm-partner-wordmark">${name}</span>`;
    const content = `
      ${visual}
      <strong>${name}</strong>
      <span><span class="st-country-flag flag-${flag}" aria-hidden="true"></span> ${country} · ${meta}</span>`;
    return `<li${duplicate ? ' aria-hidden="true"' : ''}>${hasProducts
      ? `<a class="st-partner-box" href="/catalogue/?marque=${encodeURIComponent(name)}"${duplicate ? ' tabindex="-1"' : ''}>${content}<b>Voir les produits</b></a>`
      : `<div class="st-partner-box">${content}</div>`}</li>`;
  };

  return `
    <div class="st-about">
      
      ${pageHero('equipe', breadcrumb([['À propos']]),
      'À propos de<br><span>Bismart.</span>',
      'Depuis Nouvelle Ariana, notre équipe accompagne les professionnels du chauffage et de la régulation hydraulique en Tunisie.',
      `<div class="sol-hero-actions"><a class="st-pill-btn ghost" href="#qui-sommes-nous">En savoir plus ↓</a></div>`)}

      <!-- 2. QUI SOMMES-NOUS -->
      <section class="st-section st-bg-fade" id="qui-sommes-nous">
        <div class="wrap st-grid-12">
          <div class="st-col-6 st-collage-back">
            <img src="/assets/showroom-bismart.webp" alt="Façade et showroom Bismart à Nouvelle Ariana" width="912" height="686" loading="lazy">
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
                  <img src="/assets/realisations/regulation-6.webp" alt="Modules de circulation et thermomètres sur les départs des circuits de chauffage" width="680" height="382" loading="lazy">
                  <div class="st-blueprint-photo-bar">
                    <span>MODULES DE DISTRIBUTION HYDRAULIQUE</span>
                    <span class="accent">SUR SITE</span>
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
                <a class="st-pill-btn solid" href="/contact/#quote-form"><span class="st-dash"></span><span>Demander un devis</span></a>
                <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite un conseil technique ou un devis pour mon projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
                <a class="st-pill-btn dark-outline" href="tel:+21671718323">${icon('phone')}<span>+216 71 718 323</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
