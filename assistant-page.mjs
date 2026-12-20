import { pageHero } from './page-hero.mjs';
export function assistantPage({ data, icon }) {
  const totalVariants = data.products.reduce((n, p) => n + p.variants.filter(v => v.status !== 'needs-review').length, 0);
  const starters = [
    {
      tag: 'Équilibrage hydraulique',
      title: 'Quelle vanne d’équilibrage en DN 25 ?',
      prompt: 'Quelle vanne d’équilibrage en DN 25 me conseillez-vous chez Bismart (statique vs PICV) ?'
    },
    {
      tag: 'Recherche par référence',
      title: 'Identifier la référence 1060208',
      prompt: 'Chercher la référence 1060208 et ses caractéristiques techniques.'
    },
    {
      tag: 'Surface chauffante',
      title: 'Équipements pour plancher chauffant',
      prompt: 'Quels équipements Bismart faut-il pour installer un plancher chauffant complet ?'
    },
    {
      tag: 'ECS & Solaire',
      title: 'Ballons ECS Cordivari disponibles',
      prompt: 'Quels ballons ECS Cordivari proposez-vous et quelles capacités sont disponibles ?'
    }
  ];

  return `
  <section class="ai-studio" aria-label="Assistant technique IA Bismart">
    <aside class="ai-sidebar" id="ai-sidebar" aria-label="Conversations et raccourcis">
      <div class="ai-side-top">
        <button type="button" class="ai-new-btn" id="ai-new-chat">
          <span>+</span><span>Nouvelle conversation</span>
        </button>
        <button type="button" class="ai-side-close" id="ai-side-close" aria-label="Fermer la barre latérale">×</button>
      </div>

      <div class="ai-side-section">
        <p class="ai-side-label">Conversations récentes</p>
        <ul class="ai-history-list" id="ai-history-list"></ul>
        <p class="ai-history-empty" id="ai-history-empty">Vos conversations apparaîtront ici.</p>
      </div>

      <div class="ai-side-section">
        <p class="ai-side-label">Accès direct catalogue</p>
        <div class="ai-side-links">
          <a href="/catalogue/">Catalogue complet (${data.products.length} gammes)</a>
          <a href="/documentation/">Bibliothèque PDF fabricant</a>
          <a href="/solutions/surface/#estimateur-plancher">Estimateur plancher chauffant</a>
        </div>
      </div>

      <div class="ai-side-foot">
        <a class="ai-side-quote" href="/contact/">
          <span>Ma sélection de devis</span>
          <strong id="ai-side-quote-count">0</strong>
        </a>
        <a class="ai-side-wa" id="ai-side-wa" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20conseil%20technique." target="_blank" rel="noopener">${icon('whatsapp')}<span>Parler à un technicien</span></a>
      </div>
    </aside>

    <div class="ai-main">
      <div class="ai-topbar">
        <div class="ai-topbar-left">
          <button type="button" class="ai-sidebar-toggle" id="ai-sidebar-toggle" aria-expanded="false" aria-controls="ai-sidebar" aria-label="Afficher l’historique">☰</button>
          <span class="ai-status-dot" aria-hidden="true"></span>
          <div class="ai-topbar-meta">
            <strong>Assistant Technique IA</strong>
            <span>Spécialisé Bismart · ${data.products.length} gammes · ${totalVariants} références</span>
          </div>
        </div>
        <div class="ai-topbar-right">
          <a class="ai-top-pill" href="/catalogue/">Catalogue</a>
          <a class="ai-top-pill ai-top-wa" href="https://wa.me/21692444736?text=Bonjour%20Bismart%2C%20je%20souhaite%20un%20conseil%20technique." target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>

      <div class="ai-thread" id="ai-thread" aria-live="polite">
        <div class="ai-welcome" id="ai-welcome">
          ${pageHero('assistant', '', 'Assistant<br><span>technique.</span>', 'Posez votre question sur une référence, une vanne ou un circuit de chauffage.')}
          <div class="ai-starter-grid">
            ${starters.map(s => `
              <button type="button" class="ai-starter-card" data-ai-prompt="${s.prompt.replace(/"/g, '&quot;')}">
                <small>${s.tag}</small>
                <strong>${s.title}</strong>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="ai-stream" id="ai-stream"></div>
      </div>

      <div class="ai-composer-wrap">
        <form class="ai-composer" id="ai-composer">
          <label for="ai-textarea" class="sr-only">Posez votre question technique à l’assistant Bismart</label>
          <textarea id="ai-textarea" rows="1" maxlength="1200" placeholder="Posez une question technique, une référence (ex. 1060208) ou un DN/PN…"></textarea>
          <button type="submit" class="ai-send-btn" id="ai-send-btn" aria-label="Envoyer le message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7Z"/></svg>
          </button>
        </form>
        <p class="ai-disclaimer">Spécialisé sur le catalogue Bismart Tunisie. Prix, stock et dimensionnement définitif confirmés par notre équipe à Nouvelle Ariana.</p>
      </div>
    </div>
  </section>`;
}
