export function floorGuide({ hero, icon, schematic, featuredCards = '', cta }) {
  const parts = [
    ['01 · Support de pose', 'La dalle à plots Cofloor fixe précisément le pas de pose du tube et protège l’isolation thermique avant le coulage de la chape.', 'cofloor-systeme-de-dalle-a-plots', 'Dalles à plots Cofloor'],
    ['02 · Tubes dans le sol', 'Les tubes PE-RT Copert ou PEX Copex à barrière anti-oxygène font circuler l’eau basse température de manière homogène.', 'copert-et-copex-tubes-plastiques', 'Tubes Copert et Copex'],
    ['03 · Collecteur & régulation', 'Le collecteur Multidis équilibre les boucles tandis que la station Regufloor maintient la température de départ du plancher.', 'regufloor-stations-de-regulation-pour-surfaces-chauffantes', 'Stations Regufloor'],
    ['04 · Confort pièce par pièce', 'Les coffrets Unibox E-RTL et moteurs électrothermiques Aktor T ajustent la température de chaque zone.', 'unibox-e-rtl-regulation-de-la-temperature-de-retour', 'Régulation Unibox E-RTL']
  ];
  return hero + `
    <section class="section est-section" id="estimateur-plancher">
      <div class="wrap">
        <div class="est-card" data-floor-estimator>
          <div class="est-controls">
            <span class="st-eyebrow">Outil rapide · Pré-dimensionnement</span>
            <h2>Estimez votre projet de plancher chauffant</h2>
            <span class="st-bar" aria-hidden="true"></span>
            <p class="est-lead">Renseignez votre surface et le pas de pose souhaité pour obtenir un ordre de grandeur immédiat des longueurs de tube et boucles collecteur.</p>

            <div class="est-field">
              <div class="est-label-row">
                <label for="est-area">Surface chauffée (m²)</label>
                <strong id="est-area-readout">100 m²</strong>
              </div>
              <input id="est-area" type="range" min="20" max="500" step="5" value="100">
              <div class="est-number-row">
                <label for="est-area-num" class="sr-only">Surface exacte en m²</label>
                <input id="est-area-num" type="number" min="10" max="2000" step="5" value="100">
                <span>m²</span>
              </div>
            </div>

            <div class="est-field">
              <span class="est-field-title">Pas de pose du tube</span>
              <div class="est-pills" role="group" aria-label="Pas de pose">
                <button type="button" data-est-pitch="15" aria-pressed="true"><b>15 cm</b><span>Standard confort</span></button>
                <button type="button" data-est-pitch="20" aria-pressed="false"><b>20 cm</b><span>Pièces bien isolées</span></button>
                <button type="button" data-est-pitch="10" aria-pressed="false"><b>10 cm</b><span>Zones froides / SDB</span></button>
              </div>
            </div>

            <div class="est-field">
              <span class="est-field-title">Gamme de tube envisagée</span>
              <div class="est-pills est-pills-two" role="group" aria-label="Type de tube">
                <button type="button" data-est-tube="copert" aria-pressed="true"><b>Copert (PE-RT)</b><span>Souple et polyvalent</span></button>
                <button type="button" data-est-tube="copex" aria-pressed="false"><b>Copex (PE-Xc)</b><span>Haute résistance</span></button>
              </div>
            </div>
          </div>

          <aside class="est-output" aria-live="polite">
            <div class="est-output-head">
              <span>Estimation indicative</span>
              <span class="est-badge">Basse température 35–45 °C</span>
            </div>
            <div class="est-metrics">
              <div><strong id="est-tube-m">~670 m</strong><span>Longueur de tube estimée</span><small id="est-coils">soit env. 4 couronnes de 200 m</small></div>
              <div><strong id="est-loops">8 boucles</strong><span>Départs collecteur (≤ 90 m/boucle)</span><small>Collecteur Multidis recommandé</small></div>
              <div><strong id="est-power">~7,0 kW</strong><span>Puissance thermique indicative</span><small>Base moyenne ~70 W/m² selon isolation</small></div>
            </div>
            <p class="est-disclaimer">Ordre de grandeur indicatif pour préparer votre échange. Le dimensionnement définitif dépend des déperditions réelles du bâtiment et de l’étude thermique.</p>
            <div class="est-actions">
              <a class="st-pill-btn whatsapp" id="est-whatsapp" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20devis%20pour%20un%20plancher%20chauffant%20d%27environ%20100%20m%C2%B2." target="_blank" rel="noopener">${icon('whatsapp')}<span>Envoyer l’estimation sur WhatsApp</span></a>
              <button type="button" class="st-pill-btn solid" id="est-add-kit"><span class="st-dash"></span><span>Ajouter tube + dalle au devis</span></button>
              <a class="st-pill-btn dark-outline" href="/catalogue/?categorie=surface"><span>Explorer les références surface →</span></a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    ${schematic}

    <section class="section"><div class="wrap floor-layout">
      <figure class="floor-photo"><img src="/assets/realisations/plancher-1.webp" width="590" height="440" alt="Pose du tube de chauffage entre les plots de la dalle" loading="lazy"><figcaption>Illustration de principe · Tubes de chauffage posés sur une dalle à plots.</figcaption></figure>
      <div>
        <span class="st-eyebrow">Architecture du système</span>
        <h2>Les 4 étapes clés du circuit</h2>
        <span class="st-bar" aria-hidden="true"></span>
        ${parts.map(([name, detail, slug, label]) => `<article class="floor-part"><h3>${name}</h3><p>${detail}</p><a class="text-link" href="/produits/${slug}/">${label} →</a></article>`).join('')}
      </div>
    </div></section>
    ${featuredCards ? `<section class="section light"><div class="wrap"><div class="section-heading"><div><span class="st-eyebrow">Composants certifiés</span><h2>Dans cette solution</h2><span class="st-bar" aria-hidden="true"></span></div><a class="text-link" href="/catalogue/?categorie=surface">Voir toute la sélection</a></div><div class="catalogue-grid featured-products featured-four">${featuredCards}</div></div></section>` : ''}
    ${cta()}`;
}
