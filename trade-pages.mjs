const WHATSAPP_NUM = '21692444736';
const liIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.43 8.22 13.48 9.21 13.01 9.95V8.5H9.64C9.68 9.45 9.64 19.5 9.64 19.5H13.01V13.36C13.01 13.03 13.04 12.7 13.14 12.46C13.4 11.8 14 11.12 15.02 11.12C16.34 11.12 17.07 12.13 17.07 13.61V19.5H20.44V13.02Z"/></svg>';
const FOUNDER_LINKEDIN = 'https://www.linkedin.com/in/zied-sghaier-bb010a45/';

export function founderPage({ icon, products, breadcrumb }) {
  const totalVariants = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);
  const pillars = [
    {
      num: '01',
      tag: 'Ingénierie & Conseil',
      title: 'La rigueur technique avant tout',
      text: 'Aborder chaque installation comme un système hydraulique global : dimensionnement cohérent, régulation fiable et documentation fabricant vérifiée.'
    },
    {
      num: '02',
      tag: 'Sélection Européenne',
      title: 'Des partenaires industriels de référence',
      text: 'Fédérer en Tunisie des équipements reconnus d’Oventrop, Pettinaroli, Cordivari, Cosmosolar et Viessmann pour garantir performance et pérennité.'
    },
    {
      num: '03',
      tag: 'Proximité Tunisie',
      title: 'Accompagner les professionnels sur le terrain',
      text: 'Offrir aux installateurs, bureaux d’études et maîtres d’ouvrage un interlocuteur réactif depuis le showroom et agence technique de Nouvelle Ariana.'
    }
  ];

  return `
    <div class="st-about founder-page">
      <section class="founder-hero">
        <div class="st-hero-dots" aria-hidden="true"></div>
        <svg class="st-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 560" aria-hidden="true">
          <defs>
            <linearGradient id="fndHot" x1="0%" x2="100%" y1="0%" y2="0%">
              <stop offset="0%" stop-color="#e26921" stop-opacity="0"/>
              <stop offset="35%" stop-color="#e26921" stop-opacity=".85"/>
              <stop offset="75%" stop-color="#ffae71" stop-opacity=".95"/>
              <stop offset="100%" stop-color="#e26921" stop-opacity=".1"/>
            </linearGradient>
            <linearGradient id="fndCold" x1="0%" x2="100%" y1="0%" y2="0%">
              <stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/>
              <stop offset="35%" stop-color="#0088cc" stop-opacity=".8"/>
              <stop offset="75%" stop-color="#38bdf8" stop-opacity=".85"/>
              <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path d="M-40,420 L460,420 L520,360 L1480,360" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="2"/>
          <path class="hydraulic-flow-hot" d="M-40,420 L460,420 L520,360 L1480,360" fill="none" stroke="url(#fndHot)" stroke-width="2.2" stroke-linecap="round"/>
          <path class="hydraulic-flow-cold" d="M-40,442 L472,442 L532,382 L1480,382" fill="none" stroke="url(#fndCold)" stroke-width="2.2" stroke-linecap="round"/>
        </svg>

        <div class="wrap founder-hero-grid">
          <div class="founder-hero-copy">
            ${breadcrumb([['À propos', '/a-propos/'], ['Le fondateur']])}
            <div class="st-status-chip">
              <span class="st-ping-dot"></span>
              <span>Direction &amp; Vision · Bismart Tunisie</span>
            </div>
            <h1>Le fondateur</h1>
            <p class="founder-subtitle"><strong>Zied Sghaier</strong> — Fondateur de Bismart, au service de la performance thermique et hydraulique en Tunisie.</p>
            <div class="founder-hero-actions">
              <a class="st-pill-btn ghost" href="#portrait"><span class="st-dash"></span><span>Lire plus</span></a>
              <a class="st-pill-btn founder-li-btn" href="${FOUNDER_LINKEDIN}" target="_blank" rel="noopener">${liIcon}<span>Profil LinkedIn</span></a>
            </div>
          </div>

          <figure class="founder-portrait-frame">
            <div class="founder-medallion">
              <svg class="founder-medallion-ring" viewBox="0 0 360 360" aria-hidden="true">
                <circle class="hydraulic-flow-slow-cold" cx="180" cy="180" r="172" fill="none" stroke="#38bdf8" stroke-width="1.8" opacity=".45"/>
                <circle cx="180" cy="180" r="158" fill="none" stroke="url(#fndHot)" stroke-width="3"/>
              </svg>
              <img src="/assets/fondateur-zied-sghaier.webp" alt="Portrait de Zied Sghaier, fondateur de Bismart" width="360" height="360" fetchpriority="high">
            </div>
            <figcaption>
              <strong>Zied Sghaier</strong>
              <span>Fondateur · Bismart Tunisie</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section class="st-section st-bg-fade" id="portrait" data-reveal>
        <div class="wrap st-grid-12">
          <div class="st-col-6 st-collage">
            <div class="st-collage-back">
              <img src="/assets/showroom-bismart.webp" alt="Showroom Bismart au 32 Avenue Habib Bourguiba, Nouvelle Ariana" width="912" height="686" loading="lazy">
            </div>
            <div class="st-collage-front">
              <div class="st-collage-front-img">
                <img src="/assets/WhatsApp-Image-2022-12-22-at-13.09.03-435x326.jpeg" alt="Stand Bismart et présentation de solutions thermiques aux professionnels" width="435" height="326" loading="lazy">
              </div>
              <div class="st-collage-caption">
                <span class="st-collage-caption-left"><strong>Nouvelle Ariana · Tunisie</strong></span>
                <span class="st-dot-orange"></span>
              </div>
            </div>
          </div>

          <div class="st-col-6 st-copy-stack">
            <div>
              <span class="st-eyebrow">Parcours &amp; Engagement</span>
              <h2>Bâtir une référence technique du chauffage en Tunisie.</h2>
              <span class="st-bar" aria-hidden="true"></span>
            </div>
            <p>À la tête de <strong>Bismart</strong>, <strong>Zied Sghaier</strong> porte une ambition claire : proposer en Tunisie un concepteur-distributeur spécialisé dans les systèmes thermiques innovants, régulables et durables pour les professionnels du chauffage et du bâtiment.</p>
            <p>De la surface chauffante à la chaufferie collective, en passant par l’équilibrage hydraulique et le solaire thermique, l’approche de Bismart repose sur la qualité des équipements européens sélectionnés et sur un accompagnement concret des bureaux d’études, architectes et installateurs.</p>
            <blockquote class="founder-quote">
              « Un confort thermique durable ne dépend jamais d’un seul composant : il naît de la cohérence entre l’étude, la régulation et la fiabilité de chaque équipement. »
              <cite>— Zied Sghaier, Fondateur de Bismart</cite>
            </blockquote>
            <div class="founder-inline-links">
              <a class="st-pill-btn solid" href="/contact/"><span class="st-dash"></span><span>Échanger avec notre équipe</span></a>
              <a class="text-link" href="${FOUNDER_LINKEDIN}" target="_blank" rel="noopener">Suivre Zied Sghaier sur LinkedIn ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section class="st-section st-bg-cad" data-reveal>
        <div class="wrap">
          <div class="st-center-head">
            <span class="st-eyebrow">Principes directeurs</span>
            <h2>Une vision fondée sur la maîtrise technique.</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <div class="founder-pillars" data-reveal-stagger>
            ${pillars.map(p => `
              <article class="founder-pillar-card">
                <div class="founder-pillar-top">
                  <span class="founder-pillar-num">${p.num}</span>
                  <span class="founder-pillar-tag">${p.tag}</span>
                </div>
                <h3>${p.title}</h3>
                <p>${p.text}</p>
              </article>`).join('')}
          </div>
        </div>
      </section>

      <section class="st-section st-bg-white" data-reveal>
        <div class="wrap">
          <div class="st-cta-card">
            <div class="st-cta-dots" aria-hidden="true"></div>
            <svg class="st-cta-rings" viewBox="0 0 200 200" aria-hidden="true">
              <circle class="hydraulic-flow-slow-hot" cx="100" cy="100" fill="none" r="70" stroke="#e26921" stroke-width="3"/>
              <circle class="hydraulic-flow-slow-cold" cx="100" cy="100" fill="none" r="86" stroke="#0088cc" stroke-width="2.5"/>
            </svg>
            <div class="st-cta-inner">
              <div class="st-cta-copy">
                <span class="st-cta-loc">${icon('pin')}<span>Bismart · ${products.length} gammes · ${totalVariants} références · Nouvelle Ariana</span></span>
                <h2>Discutons de votre projet thermique.</h2>
                <p>Rencontrez notre équipe au showroom de Nouvelle Ariana, explorez notre catalogue technique ou connectez-vous directement avec Zied Sghaier sur LinkedIn.</p>
              </div>
              <div class="st-cta-btns">
                <a class="st-pill-btn solid" href="/contact/"><span class="st-dash"></span><span>Demander un devis</span></a>
                <a class="st-pill-btn founder-li-btn" href="${FOUNDER_LINKEDIN}" target="_blank" rel="noopener">${liIcon}<span>LinkedIn · Zied Sghaier</span></a>
                <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite échanger avec votre équipe au sujet d’un projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>`;
}

const waHref = (text) => `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(text)}`;
const waIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3a8.5 8.5 0 1 1 15.7-4.4Z"/><path d="M9.4 8.8c-.2-.5-.4-.5-.7-.5h-.6c-.2 0-.6.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.3 2.5 1 3 .8 3.5.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.3.1-1.4-.1-.1-.3-.2-.6-.4l-1.8-.9c-.3-.1-.5-.1-.7.2l-.7.9c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-.8-1.8Z"/></svg>';

const homePartnerData = [
  { name: 'Oventrop', country: 'Allemagne', flag: 'de', meta: 'Vannes & Régulation', logo: 'OV_Logo_Claim.jpg' },
  { name: 'Pettinaroli', country: 'Italie', flag: 'it', meta: 'Équilibrage & PICV', logo: null },
  { name: 'Cordivari', country: 'Italie', flag: 'it', meta: 'Ballons & Thermique', logo: 'cordivari-1024x202.png' },
  { name: 'Cosmosolar', country: 'Grèce', flag: 'gr', meta: 'Capteurs Solaires', logo: 'cosmosolarf.png' },
  { name: 'Viessmann', country: 'Allemagne', flag: 'de', meta: 'Systèmes Thermiques', logo: 'img-logo.jpeg' }
];

export function renderSchematicSection({ products, icon, onlySystem = null }) {
  const byId = new Map(products.map(p => [p.id, p]));
  const imgSrc = (p) => String(p.imageFile).startsWith('/') ? p.imageFile : '/assets/' + encodeURIComponent(p.imageFile.split('/').pop());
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
        { num: 4, x: 78, y: 38, id: 'cocon-qtz', short: 'Vanne PICV Cocon QTZ', role: 'Vanne de régulation et d’équilibrage automatique indépendante de la pression pour garantir le débit exact sur chaque zone.' },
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
  const systems = onlySystem ? allSystems.filter(s => s.id === onlySystem) : allSystems;

  const panels = systems.map((sys, sysIdx) => {
    const items = sys.hotspots.map((spot, idx) => {
      const p = byId.get(spot.id);
      if (!p) return null;
      const validCount = p.variants.filter(v => v.status !== 'needs-review').length;
      return { ...spot, p, validCount, img: imgSrc(p), active: idx === 0 };
    }).filter(Boolean);

    const pins = items.map(item => `
      <button type="button" class="hm-hotspot${item.active ? ' is-active' : ''}" style="left:${item.x}%;top:${item.y}%" data-hotspot="${item.num}" aria-pressed="${item.active}" aria-label="${item.num}. ${item.short}">
        <span>${item.num}</span>
      </button>`).join('');

    const cards = items.map(item => `
      <div class="hm-inspector-card" data-inspector-panel="${item.num}"${item.active ? '' : ' hidden'}>
        <div class="hm-inspector-top">
          <div class="hm-inspector-photo"><img src="${item.img}" alt="${item.p.name}" width="120" height="100" loading="lazy"></div>
          <div>
            <span class="hm-inspector-kicker">Étape 0${item.num} · ${item.p.brand || 'Bismart'}</span>
            <h3>${item.short}</h3>
            <p class="hm-inspector-meta">${item.validCount} référence${item.validCount === 1 ? '' : 's'} au catalogue${item.p.datasheet ? ' · Fiche PDF fabricant' : ''}</p>
          </div>
        </div>
        <p class="hm-inspector-role">${item.role}</p>
        <div class="hm-inspector-actions">
          <a class="btn small" href="/produits/${item.p.id}/">Voir la fiche produit</a>
          ${item.p.datasheet ? `<a class="btn secondary small" href="${item.p.datasheet}" target="_blank" rel="noopener">${icon('file')}PDF</a>` : ''}
          <button type="button" class="btn secondary small" data-add="${item.p.id}">${icon('plus')}Devis</button>
        </div>
      </div>`).join('');

    const stepList = items.map(item => `
      <button type="button" class="hm-step-pill${item.active ? ' is-active' : ''}" data-hotspot="${item.num}" aria-pressed="${item.active}">
        <b>0${item.num}</b><span>${item.short}</span>
      </button>`).join('');

    return `
      <div class="hm-schematic-panel" data-schematic-panel="${sys.id}"${sysIdx === 0 ? '' : ' hidden'}>
        <div class="hm-schematic-grid">
          <div class="hm-schematic-stage">
            <div class="hm-schematic-bar">
              <span class="hm-schematic-badge">${sys.badge}</span>
              <span class="hm-schematic-legend"><i class="hot"></i>Départ chaud <i class="cold"></i>Retour</span>
            </div>
            <div class="hm-schematic-canvas">
              ${sys.svg}
              ${pins}
            </div>
            <p class="hm-schematic-tip">${sys.subtitle}</p>
          </div>
          <div class="hm-inspector">
            ${cards}
            <div class="hm-step-list" aria-label="Composants du schéma">${stepList}</div>
          </div>
        </div>
      </div>`;
  }).join('');

  return `
    <section class="hm-schematic-section st-bg-cad" id="schema-systeme" data-schematic data-reveal>
      <div class="wrap">
        <div class="hm-schematic-head">
          <div>
            <span class="st-eyebrow">Schéma interactif</span>
            <h2>Visualisez chaque composant dans son circuit.</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          ${systems.length > 1 ? `<div class="hm-schematic-tabs" role="tablist" aria-label="Choisir un circuit thermique">
            ${systems.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-schematic-tab="${s.id}">${s.label}</button>`).join('')}
          </div>` : ''}
        </div>
        ${panels}
      </div>
    </section>`;
}

export function tradeHome({ cats, products, card, icon, partners, cta }) {
  const variantCount = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);
  const appPhotos = {
    surface: 'underfloor.webp',
    chaufferie: 'boiler-room.webp',
    regulation: 'Regulation-et-Equilibrage1.jpg',
    solaire: 'solaire.jpg'
  };
  const applications = Object.entries(cats).map(([id, category]) => {
    const count = products.filter(p => p.category === id).length;
    return `
    <article class="hm-app-card">
      <a class="hm-app-media" href="/solutions/${id}/" aria-label="Découvrir ${category.short}">
        <img src="/assets/${appPhotos[id] || category.image}" alt="${category.short}" width="420" height="280" loading="lazy">
        <span class="hm-app-count">${count} famille${count > 1 ? 's' : ''}</span>
      </a>
      <div class="hm-app-body">
        <span class="hm-app-kicker">${category.kicker}</span>
        <h3><a href="/solutions/${id}/">${category.short}</a></h3>
        <p>${category.desc}</p>
        <div class="hm-app-links">
          <a class="text-link" href="/solutions/${id}/">Découvrir</a>
          <a class="hm-app-cat" href="/catalogue/?categorie=${id}">Catalogue →</a>
        </div>
      </div>
    </article>`;
  }).join('');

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
    { id: 'phares', label: 'Phares', href: '/catalogue/', ctaLabel: `Catalogue complet (${products.length})`, items: pickList(['copert-et-copex-tubes-plastiques', 'regumat-s-130-stations-pour-circuits-de-chauffage-direct', 'cocon-qtz', 'pettinaroli-91']) },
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
      ? `<a class="st-partner-box" href="/catalogue/?marque=${encodeURIComponent(partner.name)}"${duplicate ? ' tabindex="-1"' : ''}>${inner}</a>`
      : `<div class="st-partner-box">${inner}</div>`}</li>`;
  };
  const verifiedIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor"/></svg>';

  return `
    <section class="trade-hero">
      <img class="trade-photo" src="/assets/underfloor.webp" alt="Pose d’un circuit de chauffage sur une dalle à plots" width="800" height="445" fetchpriority="high">
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 560" aria-hidden="true">
        <defs>
          <linearGradient id="hmHeroHot" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stop-color="#e26921" stop-opacity="0"/>
            <stop offset="30%" stop-color="#e26921" stop-opacity="0.85"/>
            <stop offset="70%" stop-color="#ffae71" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#e26921" stop-opacity="0.15"/>
          </linearGradient>
          <linearGradient id="hmHeroCold" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stop-color="#0088cc" stop-opacity="0.1"/>
            <stop offset="30%" stop-color="#0088cc" stop-opacity="0.85"/>
            <stop offset="70%" stop-color="#38bdf8" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="M-40,440 L480,440 L540,380 L1480,380" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="2"/>
        <path d="M-40,462 L492,462 L552,402 L1480,402" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="2"/>
        <path class="hydraulic-flow-hot" d="M-40,440 L480,440 L540,380 L1480,380" fill="none" stroke="url(#hmHeroHot)" stroke-width="2.5" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,462 L492,462 L552,402 L1480,402" fill="none" stroke="url(#hmHeroCold)" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
      <div class="wrap trade-hero-inner hm-hero-grid">
        <div class="trade-copy">
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>Nouvelle Ariana · Tunisie</span></p>
          <h1>Chauffage, régulation<br>et <em>hydraulique.</em></h1>
          <p class="trade-lead">Retrouvez les équipements, références et fiches fabricant pour dimensionner, installer et équilibrer vos circuits en Tunisie.</p>
          <form action="/catalogue/" role="search" class="trade-search">
            <label for="quick-reference">Rechercher dans le catalogue technique</label>
            <div>${icon('search')}<input id="quick-reference" name="recherche" type="search" placeholder="Produit, série ou référence (ex. Cocon QTZ, 1060208, DN 25)" autocomplete="off"><button type="submit">Rechercher</button></div>
          </form>
          <div class="trade-quick-chips" aria-label="Accès rapides professionnels">
            <span>Accès pro :</span>
            <a href="/catalogue/?marque=Oventrop">Oventrop</a>
            <a href="/catalogue/?marque=Pettinaroli">Pettinaroli</a>
            <a href="/catalogue/?marque=Cordivari">Cordivari</a>
            <a href="/documentation/">Fiches PDF</a>
            <a href="#schema-systeme">Schémas interactifs</a>
          </div>
          <div class="trade-hero-foot">
            <a class="floor-entry" href="/solutions/surface/">Préparer mon projet de plancher chauffant →</a>
            <a class="trade-wa-inline" href="${waHref('Bonjour Bismart, je souhaite un conseil technique ou un devis pour mon projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
          </div>
        </div>
        <div class="st-hero-badge-wrap hm-hero-card-wrap">
          <aside class="st-frosted-card" aria-label="Spécifications du catalogue Bismart">
            <div class="st-frosted-top">
              <span>Catalogue Technique</span>
              <span class="st-verified">${verifiedIcon}</span>
            </div>
            <div class="st-frosted-stats">
              <div><strong>${products.length}</strong><span>Gammes actives</span></div>
              <div><strong class="accent">${variantCount}</strong><span>Références vérifiées</span></div>
            </div>
            <div class="st-flow-meter">
              <div class="st-flow-labels">
                <span class="hot"><i></i>Départ 45°C</span>
                <span class="cold"><i></i>Retour 35°C</span>
              </div>
              <div class="st-flow-bar"><span class="hot"></span><span class="cold"></span></div>
              <small>Filtres DN / PN · Fiches PDF fabricant</small>
            </div>
            <a class="hm-frosted-link" href="/catalogue/">Ouvrir le catalogue complet →</a>
          </aside>
        </div>
      </div>
    </section>

    <section class="application-section wrap" data-reveal>
      <div class="trade-heading">
        <div>
          <span class="st-eyebrow">Quatre univers techniques</span>
          <h2>Nos applications</h2>
          <span class="st-bar" aria-hidden="true"></span>
        </div>
        <a class="text-link" href="/solutions/">Toutes les solutions</a>
      </div>
      <div class="hm-apps-grid" data-reveal-stagger>${applications}</div>
    </section>

    ${renderSchematicSection({ products, icon })}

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
          <h2>Des solutions complètes, un accompagnement de terrain en Tunisie.</h2>
          <span class="st-bar" aria-hidden="true"></span>
          <p>Depuis notre agence de <strong>Nouvelle Ariana</strong>, Bismart accompagne les installateurs, bureaux d’études et maîtres d’ouvrage dans le choix d’équipements européens fiables pour le chauffage, la régulation hydraulique et le solaire thermique.</p>
          <ul class="st-checks">
            <li><span class="chk hot">✓</span><span>Catalogue technique vérifié avec filtres DN, PN, matières et fiches PDF</span></li>
            <li><span class="chk cold">✓</span><span>Devis préparé en ligne par e-mail ou envoyé directement sur WhatsApp</span></li>
          </ul>
          <div class="trade-about-actions">
            <a class="st-pill-btn solid" href="/contact/"><span class="st-dash"></span><span>Demander un devis</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite échanger avec votre équipe technique.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a>
            <a class="text-link" href="/a-propos/">Découvrir notre expertise</a>
          </div>
        </div>
      </div>
    </section>

    <section class="featured-section" data-showcase data-reveal><div class="wrap">
      <div class="showcase-head">
        <div>
          <span class="st-eyebrow">Gammes phares par univers</span>
          <h2>Sélection de produits</h2>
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

    <section class="hm-partners-section" data-reveal>
      <div class="wrap">
        <div class="trade-heading">
          <div>
            <span class="st-eyebrow">Garantie européenne</span>
            <h2>Nos partenaires industriels</h2>
            <span class="st-bar" aria-hidden="true"></span>
          </div>
          <a class="text-link" href="/catalogue/">Explorer par marque</a>
        </div>
        <div class="st-carousel st-partners-carousel" data-carousel role="region" aria-label="Marques partenaires">
          <button class="st-carousel-btn prev" type="button" aria-label="Marques précédentes" data-carousel-prev>‹</button>
          <div class="st-marquee-wrap" data-carousel-viewport>
            <ul class="st-marquee-track" data-carousel-track>
              ${homePartnerData.map(p => renderHomePartner(p, false)).join('')}
              ${homePartnerData.map(p => renderHomePartner(p, true)).join('')}
            </ul>
          </div>
          <button class="st-carousel-btn next" type="button" aria-label="Marques suivantes" data-carousel-next>›</button>
        </div>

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
              <a class="st-pill-btn solid" href="/contact/"><span class="st-dash"></span><span>Demander un devis</span></a>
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
  const verifiedIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor"/></svg>';
  return `
    <section class="sol-hero ct-hero">
      <img class="sol-hero-photo" src="/assets/showroom-bismart.webp" alt="Showroom Bismart au 32 Avenue Habib Bourguiba, Nouvelle Ariana" width="912" height="686" fetchpriority="high">
      <div class="sol-hero-scrim" aria-hidden="true"></div>
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 460" aria-hidden="true">
        <defs>
          <linearGradient id="ctHot" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#e26921" stop-opacity="0"/><stop offset="40%" stop-color="#ec772e" stop-opacity=".85"/><stop offset="100%" stop-color="#ffae71" stop-opacity=".15"/></linearGradient>
          <linearGradient id="ctCold" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/><stop offset="50%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="hydraulic-flow-hot" d="M-40,360 L460,360 L520,300 L1480,300" fill="none" stroke="url(#ctHot)" stroke-width="2.2" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,382 L472,382 L532,322 L1480,322" fill="none" stroke="url(#ctCold)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      <div class="wrap sol-hero-grid">
        <div class="sol-hero-copy">
          ${breadcrumb([['Contact & devis']])}
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>Showroom &amp; Agence Technique · Nouvelle Ariana</span></p>
          <h1>Parlons de votre <span>projet.</span></h1>
          <p class="trade-lead">Une référence à confirmer, un devis à chiffrer ou un plan à étudier ? Préparez votre sélection ci-dessous ou contactez-nous directement par WhatsApp, téléphone ou e-mail.</p>
          <div class="sol-hero-actions">
            <a class="st-pill-btn solid" href="#quote-form"><span class="st-dash"></span><span>Préparer mon devis</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref('Bonjour Bismart, je souhaite un conseil technique ou un devis pour mon projet.')}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp direct</span></a>
            <a class="st-pill-btn ghost" href="#localisation-bismart"><span class="st-dash"></span><span>Voir la carte</span></a>
          </div>
        </div>
        <aside class="st-frosted-card sol-hero-card" aria-label="Coordonnées directes Bismart">
          <div class="st-frosted-top">
            <span>Agence Nouvelle Ariana</span>
            <span class="st-verified">${verifiedIcon}</span>
          </div>
          <div class="ct-frosted-lines">
            <div><small>Téléphone</small><strong>+216 71 718 323 · 92 444 736</strong></div>
            <div><small>Devis &amp; Technique</small><strong>commercial@bismart.tn</strong></div>
            <div><small>Adresse</small><strong>32 Av. Habib Bourguiba, Ariana 2080</strong></div>
          </div>
          <a class="hm-frosted-link" href="${BISMART_MAPS_LINK}" target="_blank" rel="noopener">Ouvrir l’itinéraire Google Maps ↗</a>
        </aside>
      </div>
    </section>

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
            <span class="st-eyebrow">Devis &amp; conseil technique</span>
            <h2>Préparer ma demande de devis</h2>
            <span class="st-bar" aria-hidden="true"></span>
            <p class="form-intro">Composez votre liste d’équipements avec quantités, précisez votre projet, puis envoyez le récapitulatif en un clic sur WhatsApp ou par e-mail.</p>
          </div>

          <div class="selection-box ct-selection-box">
            <div class="selection-box-head">
              <h3><span class="ct-step-badge">1</span> Les produits de ma demande</h3>
              <a class="btn btn-whatsapp small" id="send-whatsapp-selection" href="${waHref('Bonjour Bismart, je souhaite un devis.')}" target="_blank" rel="noopener" hidden>${waIcon}<span>Envoyer la sélection sur WhatsApp</span></a>
            </div>

            <div class="ct-quick-add">
              <label for="contact-quick-add" class="sr-only">Ajouter rapidement un produit ou une référence</label>
              ${icon('search')}
              <input id="contact-quick-add" type="search" placeholder="Ajouter rapidement un produit ou une référence (ex. Cocon QTZ, 1060208)…" autocomplete="off">
              <div class="ct-quick-results" id="contact-quick-results" hidden role="listbox" aria-label="Suggestions catalogue"></div>
            </div>

            <ul class="selected-list ct-selected-list" id="selected-products"></ul>
            <p class="empty-selection">Aucun produit sélectionné pour le moment. Utilisez la barre ci-dessus, décrivez votre besoin ci-dessous ou <a class="text-link" href="/catalogue/">explorez le catalogue complet</a>.</p>
          </div>

          <div class="ct-step-heading"><span class="ct-step-badge">2</span> Votre profil et votre besoin</div>

          <div class="ct-chip-group">
            <span class="ct-chip-label">Vous êtes</span>
            <input type="hidden" id="profile" name="profile" value="Installateur / Plombier">
            <div class="ct-pills" role="group" aria-label="Votre profil professionnel">
              <button type="button" data-profile-chip="Installateur / Plombier" aria-pressed="true">Installateur / Plombier</button>
              <button type="button" data-profile-chip="Bureau d’études / Architecte" aria-pressed="false">Bureau d’études / Architecte</button>
              <button type="button" data-profile-chip="Promoteur immobilier" aria-pressed="false">Promoteur immobilier</button>
              <button type="button" data-profile-chip="Particulier / Maître d’ouvrage" aria-pressed="false">Particulier</button>
            </div>
          </div>

          <div class="ct-chip-group">
            <span class="ct-chip-label">Solution recherchée *</span>
            <div class="ct-pills" role="group" aria-label="Choisir une solution">
              <button type="button" data-need-chip="surface" aria-pressed="false">Surface chauffante</button>
              <button type="button" data-need-chip="chaufferie" aria-pressed="false">Local chaufferie</button>
              <button type="button" data-need-chip="regulation" aria-pressed="false">Régulation &amp; équilibrage</button>
              <button type="button" data-need-chip="solaire" aria-pressed="false">Solaire thermique</button>
              <button type="button" data-need-chip="autre" aria-pressed="false">Projet global / autre</button>
            </div>
          </div>

          <div class="ct-step-heading"><span class="ct-step-badge">3</span> Vos coordonnées et détails du projet</div>

          <div class="form-grid">
            <div class="field"><label for="name">Nom et prénom *</label><input id="name" name="name" autocomplete="name" required maxlength="120" placeholder="Ex. Ahmed Ben Ali"></div>
            <div class="field"><label for="company">Entreprise / Cabinet <span>(facultatif)</span></label><input id="company" name="company" autocomplete="organization" maxlength="160" placeholder="Nom de votre société ou bureau d’études"></div>
            <div class="field"><label for="email">Adresse e-mail *</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="180" placeholder="nom@entreprise.tn"></div>
            <div class="field"><label for="phone">Téléphone / WhatsApp <span>(facultatif)</span></label><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="+216 …"></div>
            <div class="field"><label for="need">Votre besoin *</label><div class="select-wrap"><select id="need" name="need" required><option value="">Choisir une solution</option><option value="surface">Surface chauffante</option><option value="chaufferie">Local chaufferie</option><option value="regulation">Régulation & équilibrage</option><option value="solaire">Solaire thermique</option><option value="autre">Projet global / autre demande</option></select></div></div>
            <div class="field"><label for="location">Ville / Gouvernorat <span>(facultatif)</span></label><input id="location" name="location" autocomplete="address-level2" maxlength="120" placeholder="Ex. Tunis, Ariana, Sousse, Sfax…"></div>
            <div class="field full"><label for="message">Décrivez votre projet *</label><textarea id="message" name="message" required minlength="10" maxlength="5000" placeholder="Type de bâtiment, surface approximative, équipements existants, références ou délais souhaités…"></textarea></div>
          </div>

          <div class="form-footer">
            <button class="st-pill-btn solid" type="submit"><span class="st-dash"></span><span>Préparer ma demande</span></button>
            <p class="form-privacy">Les champs marqués * sont obligatoires. Vos informations restent dans cette page jusqu’à l’ouverture de votre messagerie ou de WhatsApp. <a href="/confidentialite/">En savoir plus</a>.</p>
          </div>

          <div class="ct-estimator-hint">
            <span>Projet de plancher chauffant ?</span>
            <a class="text-link" href="/solutions/surface/#estimateur-plancher">Estimer rapidement vos longueurs de tube et boucles →</a>
          </div>

          <section class="email-preview ct-preview" id="email-preview" hidden tabindex="-1" aria-labelledby="email-preview-heading">
            <h3 id="email-preview-heading">Votre demande est prête à être envoyée.</h3>
            <p>Destinataire : <strong>WhatsApp +216 92 444 736</strong> ou <strong>commercial@bismart.tn</strong>. Vérifiez le récapitulatif puis choisissez votre canal.</p>
            <pre id="email-body"></pre>
            <div class="actions">
              <a class="st-pill-btn whatsapp" id="open-whatsapp" href="${waHref('Bonjour Bismart')}" target="_blank" rel="noopener">${waIcon}<span>Envoyer sur WhatsApp</span></a>
              <a class="st-pill-btn solid" id="open-email" href="mailto:commercial@bismart.tn"><span class="st-dash"></span><span>Ouvrir ma messagerie</span></a>
              <button class="btn secondary small" id="copy-email" type="button">Copier</button>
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
    <section class="sol-hero tv-hero">
      <img class="sol-hero-photo" src="/assets/tv-apogee.webp" alt="Bismart TV — Témoignages et chantiers en vidéo" width="960" height="540" fetchpriority="high">
      <div class="sol-hero-scrim" aria-hidden="true"></div>
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 460" aria-hidden="true">
        <defs>
          <linearGradient id="tvHot" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#e26921" stop-opacity="0"/><stop offset="40%" stop-color="#ec772e" stop-opacity=".85"/><stop offset="100%" stop-color="#ffae71" stop-opacity=".15"/></linearGradient>
          <linearGradient id="tvCold" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/><stop offset="50%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="hydraulic-flow-hot" d="M-40,360 L460,360 L520,300 L1480,300" fill="none" stroke="url(#tvHot)" stroke-width="2.2" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,382 L472,382 L532,322 L1480,322" fill="none" stroke="url(#tvCold)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      <div class="wrap sol-hero-grid">
        <div class="sol-hero-copy">
          ${breadcrumb([['Réalisations', '/realisations/'], ['Bismart TV']])}
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>Chaîne Officielle · @bismarttn</span></p>
          <h1>Bismart <span>TV</span></h1>
          <p class="trade-lead">Retrouvez nos chantiers sur le terrain et les retours d’expérience de promoteurs immobiliers et d’architectes en Tunisie.</p>
          <div class="sol-hero-actions">
            <a class="st-pill-btn tv-yt-btn" href="https://www.youtube.com/@bismarttn" target="_blank" rel="noopener">${ytIcon}<span>Voir la chaîne YouTube</span></a>
            <a class="st-pill-btn ghost" href="/realisations/"><span class="st-dash"></span><span>Galerie photos</span></a>
          </div>
        </div>
        <aside class="st-frosted-card sol-hero-card" aria-label="Chaîne Bismart TV">
          <div class="st-frosted-top">
            <span>Bismart TV · YouTube</span>
            <span class="st-verified">${ytIcon}</span>
          </div>
          <div class="st-frosted-stats">
            <div><strong>${bismartVideos.length}</strong><span>Vidéos publiées</span></div>
            <div><strong class="accent">100%</strong><span>Terrain Tunisie</span></div>
          </div>
          <div class="doc-hero-brands">
            <span>Promoteurs · Architectes · Installations de plancher chauffant</span>
          </div>
          <a class="hm-frosted-link" href="https://www.youtube.com/@bismarttn" target="_blank" rel="noopener">S’abonner sur @bismarttn ↗</a>
        </aside>
      </div>
    </section>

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
  const photos = {
    surface: '/assets/underfloor.webp',
    chaufferie: '/assets/boiler-room.webp',
    regulation: '/assets/Regulation-et-Equilibrage1.jpg',
    solaire: '/assets/solaire.jpg'
  };
  const verifiedIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor"/></svg>';
  const famCount = products.length;
  const refCount = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);
  const pdfCount = new Set(products.flatMap(p => (p.documents || []).filter(d => d.status === 'family-matched').map(d => d.file))).size;
  const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];
  const photo = photos[id] || '/assets/' + category.image;

  return `
    <section class="sol-hero sol-sub-hero">
      <img class="sol-hero-photo" src="${photo}" alt="${category.short}" width="1280" height="720" fetchpriority="high">
      <div class="sol-hero-scrim" aria-hidden="true"></div>
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 460" aria-hidden="true">
        <defs>
          <linearGradient id="solHot-${id}" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#e26921" stop-opacity="0"/><stop offset="40%" stop-color="#ec772e" stop-opacity=".85"/><stop offset="100%" stop-color="#ffae71" stop-opacity=".15"/></linearGradient>
          <linearGradient id="solCold-${id}" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/><stop offset="50%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="hydraulic-flow-hot" d="M-40,360 L460,360 L520,300 L1480,300" fill="none" stroke="url(#solHot-${id})" stroke-width="2.2" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,382 L472,382 L532,322 L1480,322" fill="none" stroke="url(#solCold-${id})" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      <div class="wrap sol-hero-grid">
        <div class="sol-hero-copy">
          ${breadcrumb([['Nos solutions', '/solutions/'], [category.short]])}
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>${category.kicker}</span></p>
          <h1>${category.title}</h1>
          <p class="trade-lead">${category.desc}</p>
          <div class="sol-hero-actions">
            ${extraCta}
            <a class="st-pill-btn solid" href="/catalogue/?categorie=${id}"><span class="st-dash"></span><span>Voir les ${famCount} familles</span></a>
            <a class="st-pill-btn whatsapp" href="${waHref(`Bonjour Bismart, je souhaite un conseil technique pour un projet en ${category.short}.`)}" target="_blank" rel="noopener">${waIcon}<span>Conseil WhatsApp</span></a>
          </div>
        </div>
        <aside class="st-frosted-card sol-hero-card" aria-label="Chiffres de la solution ${category.short}">
          <div class="st-frosted-top">
            <span>Univers · ${category.short}</span>
            <span class="st-verified">${verifiedIcon}</span>
          </div>
          <div class="st-frosted-stats">
            <div><strong>${famCount}</strong><span>Familles produits</span></div>
            <div><strong class="accent">${refCount || pdfCount}</strong><span>${refCount ? 'Références catalogue' : 'Fiches PDF'}</span></div>
          </div>
          <div class="doc-hero-brands">
            <span>${pdfCount} fiche${pdfCount > 1 ? 's' : ''} PDF fabricant${brands.length ? ' · ' + brands.join(' · ') : ''}</span>
          </div>
          <a class="hm-frosted-link" href="/documentation/?categorie=${id}">Consulter les PDF de cette solution →</a>
        </aside>
      </div>
    </section>`;
}

export function solutionsHubPage({ cats, products, breadcrumb, icon, approach, cta }) {
  const photos = {
    surface: '/assets/underfloor.webp',
    chaufferie: '/assets/boiler-room.webp',
    regulation: '/assets/Regulation-et-Equilibrage1.jpg',
    solaire: '/assets/solaire.jpg'
  };
  const verifiedIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor"/></svg>';
  const totalRefs = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);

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
    <section class="sol-hero">
      <img class="sol-hero-photo" src="/assets/boiler-room.webp" alt="Installations thermiques et hydrauliques Bismart" width="1280" height="720" fetchpriority="high">
      <div class="sol-hero-scrim" aria-hidden="true"></div>
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 480" aria-hidden="true">
        <defs>
          <linearGradient id="solHubHot" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#e26921" stop-opacity="0"/><stop offset="40%" stop-color="#ec772e" stop-opacity=".85"/><stop offset="100%" stop-color="#ffae71" stop-opacity=".15"/></linearGradient>
          <linearGradient id="solHubCold" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/><stop offset="50%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="hydraulic-flow-hot" d="M-40,380 L460,380 L520,320 L1480,320" fill="none" stroke="url(#solHubHot)" stroke-width="2.4" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,402 L472,402 L532,342 L1480,342" fill="none" stroke="url(#solHubCold)" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
      <div class="wrap sol-hero-grid">
        <div class="sol-hero-copy">
          ${breadcrumb([['Nos solutions']])}
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>Ingénierie &amp; Distribution · Tunisie</span></p>
          <h1>Applications <span>thermiques</span></h1>
          <p class="trade-lead">Une installation performante commence par des équipements cohérents. Explorez nos quatre univers : chauffage de surface, local chaufferie, régulation hydraulique et solaire thermique.</p>
          <div class="trade-quick-chips" aria-label="Accès rapide aux univers">
            <span>Univers :</span>
            ${Object.entries(cats).map(([id, c]) => `<a href="/solutions/${id}/">${c.short}</a>`).join('')}
          </div>
        </div>
        <aside class="st-frosted-card sol-hero-card" aria-label="Vue d’ensemble des solutions Bismart">
          <div class="st-frosted-top">
            <span>4 Univers Complets</span>
            <span class="st-verified">${verifiedIcon}</span>
          </div>
          <div class="st-frosted-stats">
            <div><strong>${products.length}</strong><span>Gammes actives</span></div>
            <div><strong class="accent">${totalRefs}</strong><span>Références vérifiées</span></div>
          </div>
          <div class="doc-hero-brands">
            <span>Oventrop · Pettinaroli · Cordivari · Cosmosolar</span>
          </div>
          <a class="hm-frosted-link" href="/solutions/surface/#estimateur-plancher">Estimer mon plancher chauffant →</a>
        </aside>
      </div>
    </section>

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
  const verifiedIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.5-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" fill="currentColor"/></svg>';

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
  const totalPages = [...allUniqueFiles.values()].reduce((n, x) => n + (Number(x.doc.pages) || 0), 0);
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
    <section class="doc-hero">
      <div class="st-hero-dots" aria-hidden="true"></div>
      <svg class="trade-hero-pipes" preserveAspectRatio="none" viewBox="0 0 1440 420" aria-hidden="true">
        <defs>
          <linearGradient id="docHot" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#e26921" stop-opacity="0"/><stop offset="40%" stop-color="#ec772e" stop-opacity=".85"/><stop offset="100%" stop-color="#ffae71" stop-opacity=".15"/></linearGradient>
          <linearGradient id="docCold" x1="0%" x2="100%" y1="0%" y2="0%"><stop offset="0%" stop-color="#0088cc" stop-opacity=".1"/><stop offset="50%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/></linearGradient>
        </defs>
        <path class="hydraulic-flow-hot" d="M-40,330 L460,330 L520,270 L1480,270" fill="none" stroke="url(#docHot)" stroke-width="2.2" stroke-linecap="round"/>
        <path class="hydraulic-flow-cold" d="M-40,350 L472,350 L532,290 L1480,290" fill="none" stroke="url(#docCold)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      <div class="wrap doc-hero-grid">
        <div class="doc-hero-copy">
          ${breadcrumb([['Documentation']])}
          <p class="st-status-chip"><span class="st-ping-dot"></span><span>Bibliothèque Fabricant Vérifiée</span></p>
          <h1>Documentation <span>technique</span></h1>
          <p class="trade-lead">Consultez et téléchargez les fiches techniques et extraits catalogues par marque, application, diamètre ou référence produit.</p>
          <div class="doc-search-box">
            <label for="doc-search" class="sr-only">Rechercher une fiche technique</label>
            ${icon('search')}
            <input id="doc-search" type="search" placeholder="Produit, marque, référence ou DN (ex. Cocon QTZ, 1060208, DN 25…)" autocomplete="off">
            <button type="button" id="doc-search-clear" class="doc-search-clear" hidden aria-label="Effacer la recherche">×</button>
          </div>
          <div class="doc-examples" aria-label="Exemples de recherche">
            <span>Exemples :</span>
            ${['Cocon QTZ', 'Regumat', 'Cofloor', 'EvoPICV 91', 'Cordivari', '1060208'].map(ex => `<button type="button" data-doc-example="${ex}">${ex}</button>`).join('')}
          </div>
        </div>
        <aside class="st-frosted-card doc-hero-card" aria-label="Chiffres de la bibliothèque PDF">
          <div class="st-frosted-top">
            <span>Fiches Fabricant PDF</span>
            <span class="st-verified">${verifiedIcon}</span>
          </div>
          <div class="st-frosted-stats">
            <div><strong>${totalDocs}</strong><span>Fiches PDF</span></div>
            <div><strong class="accent">${totalPages}</strong><span>Pages techniques</span></div>
          </div>
          <div class="doc-hero-brands">
            <span>${brands.length} marques documentées : ${brands.map(([b]) => escape(b)).join(' · ')}</span>
          </div>
          <a class="hm-frosted-link" href="/catalogue/">Filtrer dans le catalogue produit →</a>
        </aside>
      </div>
    </section>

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
    { href: '/solutions/surface/', img: 'underfloor.webp', ic: 'grid', tag: 'Diffusion douce', title: 'Surface chauffante', desc: 'Planchers chauffants basse température et confort thermique invisible.' },
    { href: '/solutions/chaufferie/', img: 'boiler-room.webp', ic: 'pump', tag: 'Production collective', title: 'Local chaufferie', desc: 'Groupes de pompage, collecteurs acier inox et bouteilles de découplage.' },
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

  const partnerCards = homePartnerData;
  const totalVariants = products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);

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
      <!-- 1. HERO WITH ANIMATED HYDRAULIC FLOW PULSES -->
      <section class="st-hero">
        <div class="st-hero-bg">
          <img src="/assets/underfloor.webp" alt="Système de plancher chauffant et collecteurs hydrauliques Bismart" width="1440" height="620" fetchpriority="high">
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
              <a class="st-method-link" href="/le-fondateur/"><span>Découvrir le fondateur</span>${stSvg('arrow')}</a>
            </div>
          </div>

          <div class="st-hero-badge-wrap">
            <aside class="st-frosted-card" aria-label="Spécifications catalogue Bismart">
              <div class="st-frosted-top">
                <span>Spécifications Catalogue</span>
                <span class="st-verified">${stSvg('verified')}</span>
              </div>
              <div class="st-frosted-stats">
                <div><strong>${products.length}</strong><span>Gammes catalogue</span></div>
                <div><strong class="accent">${totalVariants}</strong><span>Références vérifiées</span></div>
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
              <img src="/assets/showroom-bismart.webp" alt="Façade et showroom Bismart à Nouvelle Ariana" width="912" height="686" loading="lazy">
            </div>
            <div class="st-collage-front">
              <div class="st-collage-front-img">
                <img src="/assets/hero-heating.webp" alt="Collecteur en acier inoxydable et régulation de plancher chauffant" width="460" height="345" loading="lazy">
              </div>
              <div class="st-collage-caption">
                <span class="st-collage-caption-left">${stSvg('arch')}<strong>${products.length} gammes · ${totalVariants} références</strong></span>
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
                  <img src="/assets/hero-heating.webp" alt="Collecteurs et modules de distribution hydraulique Bismart" width="680" height="382" loading="lazy">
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
