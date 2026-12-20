// All photos are local. The copy and page-specific controls stay in the page templates.
const photos = {
  solutions: ['hero-expertise.webp', 'Stations hydrauliques exposées au salon Bismart'],
  regulation: ['regulation-hydraulique.webp', 'Vanne de régulation motorisée sur un réseau de chauffage'],
  surface: ['plancher-villa.webp', 'Pose des tubes de chauffage au sol dans une villa'],
  chaufferie: ['realisations/regulation-1.webp', 'Circulateurs et conduites isolées en chaufferie'],
  solaire: ['bis-solaire.webp', 'Capteurs solaires thermiques sur une toiture'],
  catalogue: ['bis-vannes.webp', 'Rangée de vannes sur un collecteur'],
  documentation: ['hero-documentation.webp', 'Consultation d’un catalogue technique au salon Bismart'],
  schemas: ['realisations/bancs-1.webp', 'Circuit hydraulique sur un banc de démonstration'],
  realisations: ['realisations/mesures-5.webp', 'Équipe technique autour des circulateurs en chaufferie'],
  equipe: ['hero-equipe.webp', 'Présentation technique sur le stand Bismart'],
  tv: ['hero-television.webp', 'Enseigne Bismart au salon professionnel'],
  contact: ['showroom-bismart.webp', 'Façade du showroom Bismart à Nouvelle Ariana'],
  confidentialite: ['hero-confidentialite.webp', 'Documentation présentée sur le stand Bismart'],
  assistant: ['smart-home.jpg', 'Consultation des réglages sur tablette'],
  rapport: ['realisations/mesures-4.webp', 'Consultation des données techniques sur ordinateur']
};

export function pageHero(key, trail, title, description, controls = '') {
  const [photo, alt] = photos[key];
  return `<section class="page-intro field-hero field-${key}" aria-labelledby="field-title">
    <div class="field-photo"><img src="/assets/${photo}" alt="${alt}" fetchpriority="high"></div>
    <div class="wrap"><div class="field-copy">
      ${trail}
      <h1 id="field-title">${title}</h1>
      <p class="lead">${description}</p>
      ${controls}
    </div></div>
  </section>`;
}
