export function floorGuide(intro) {
  const parts = [
    ['Support de pose', 'La dalle à plots maintient le tube en place avant le coulage de la chape.', 'cofloor-systeme-de-dalle-a-plots', 'Dalles Cofloor'],
    ['Tubes dans le sol', 'L’eau circule dans les boucles pour transmettre la chaleur au sol.', 'copert-et-copex-tubes-plastiques', 'Tubes Copert et Copex'],
    ['Collecteur et régulation', 'Le collecteur répartit l’eau entre les boucles. Une station de régulation permet de régler la température de départ du circuit.', 'regufloor-stations-de-regulation-pour-surfaces-chauffantes', 'Stations Regufloor']
  ];
  return intro('Plancher chauffant', 'Du support de pose à la régulation, repérez les composants de votre installation et préparez votre demande de devis.', [['Nos solutions','/solutions/'],['Plancher chauffant']]) + `
    <section class="section"><div class="wrap floor-layout">
      <figure class="floor-photo"><img src="/assets/underfloor.jpg" width="800" height="445" alt="Pose du tube de chauffage entre les plots de la dalle"><figcaption>Pose du circuit · Le tube suit les passages entre les plots.</figcaption></figure>
      <div><h2>Comprendre le circuit</h2>${parts.map(([name, detail, slug, label]) => `<article class="floor-part"><h3>${name}</h3><p>${detail}</p><a class="text-link" href="/produits/${slug}/">${label}</a></article>`).join('')}</div>
    </div></section>
    <section class="section light"><div class="wrap"><h2>Préparer mon projet</h2><p>Pour un conseil technique, indiquez la surface à chauffer, les pièces concernées et le générateur prévu ou existant.</p><div class="floor-actions"><a class="btn" href="mailto:technique@bismart.tn?subject=Conseil%20technique%20%E2%80%93%20plancher%20chauffant">Demander un conseil technique</a><a class="text-link" href="/catalogue/?categorie=surface">Choisir mes références pour un devis</a></div></div></section>`;
}

