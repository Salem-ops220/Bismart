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
