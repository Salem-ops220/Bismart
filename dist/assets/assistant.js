(() => {
  'use strict';

  const STORAGE_KEY = 'bismart-ai-chat-v1';
  const QUOTE_KEY = 'bismart-quote-v1';
  const WA_NUM = '21692444736';
  const STARTERS = [
    'Quelle vanne d’équilibrage en DN 25 ?',
    'Chercher la référence 1060208',
    'Équipements pour plancher chauffant',
    'Ballons ECS Cordivari disponibles'
  ];

  let history = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) history = saved.slice(-16);
  } catch {}

  const saveHistory = () => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-16))); } catch {}
  };

  const getQuoteIds = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(QUOTE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function formatReply(text) {
    const lines = esc(text).split(/\r?\n/);
    const out = [];
    let inList = false;
    const inline = s => s
      .replace(/\[([^\]]+)\]\((\/(?:catalogue|contact|documentation|solutions|produits|realisations|a-propos|assets|wp-content)\/[^)\s]*)\)/gi, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(^|[\s(])(\/(?:catalogue|contact|documentation|solutions|produits|realisations|a-propos)\/[a-z0-9\-/?=&#%]*)/gi, '$1<a href="$2">$2</a>');

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        if (inList) { out.push('</ul>'); inList = false; }
        continue;
      }
      const bullet = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
      if (bullet) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push(`<li>${inline(bullet[1])}</li>`);
      } else {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push(`<p>${inline(line)}</p>`);
      }
    }
    if (inList) out.push('</ul>');
    return out.join('') || `<p>${esc(text)}</p>`;
  }

  const root = document.createElement('div');
  root.className = 'bai-root';
  root.innerHTML = `
    <button type="button" class="bai-fab" id="bai-fab" aria-expanded="false" aria-controls="bai-panel" aria-label="Ouvrir l’assistant technique IA Bismart">
      <svg class="bai-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/>
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>
      </svg>
      <span class="bai-fab-label">Assistant IA</span>
    </button>
    <section class="bai-panel" id="bai-panel" hidden role="dialog" aria-label="Assistant technique IA Bismart">
      <header class="bai-head">
        <div class="bai-head-title">
          <span class="bai-dot" aria-hidden="true"></span>
          <div>
            <strong>Assistant Bismart</strong>
            <small>Conseil technique · Catalogue IA</small>
          </div>
        </div>
        <div class="bai-head-actions">
          <a class="bai-icon-btn" href="/assistant/" title="Ouvrir en plein écran" aria-label="Ouvrir l’assistant en plein écran">⤢</a>
          <button type="button" class="bai-icon-btn" id="bai-clear" title="Nouvelle conversation" aria-label="Nouvelle conversation">↺</button>
          <button type="button" class="bai-icon-btn" id="bai-close" title="Fermer" aria-label="Fermer l’assistant">×</button>
        </div>
      </header>
      <div class="bai-messages" id="bai-messages" aria-live="polite"></div>
      <div class="bai-starters" id="bai-starters"></div>
      <form class="bai-form" id="bai-form">
        <label for="bai-input" class="sr-only">Posez votre question technique</label>
        <input id="bai-input" type="text" placeholder="Posez une question (réf., DN, produit…)" autocomplete="off" maxlength="1000">
        <button type="submit" id="bai-send" aria-label="Envoyer">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7Z"/></svg>
        </button>
      </form>
      <footer class="bai-foot">
        <span>Réponses basées sur le catalogue Bismart.</span>
        <a id="bai-wa" href="https://wa.me/${WA_NUM}?text=${encodeURIComponent('Bonjour Bismart, je souhaite un conseil technique.')}" target="_blank" rel="noopener">WhatsApp direct ↗</a>
      </footer>
    </section>
  `;
  document.body.append(root);

  const fab = root.querySelector('#bai-fab');
  const panel = root.querySelector('#bai-panel');
  const messagesEl = root.querySelector('#bai-messages');
  const startersEl = root.querySelector('#bai-starters');
  const form = root.querySelector('#bai-form');
  const input = root.querySelector('#bai-input');
  const sendBtn = root.querySelector('#bai-send');
  const waLink = root.querySelector('#bai-wa');

  let isBusy = false;

  function syncQuoteButtons() {
    const ids = getQuoteIds();
    root.querySelectorAll('[data-bai-add]').forEach(btn => {
      const added = ids.includes(btn.dataset.baiAdd);
      btn.setAttribute('aria-pressed', String(added));
      btn.textContent = added ? '✓ Ajouté' : '+ Devis';
    });
  }

  function renderProductCards(products) {
    if (!products?.length) return null;
    const wrap = document.createElement('div');
    wrap.className = 'bai-cards';
    const ids = getQuoteIds();
    for (const p of products) {
      const quoteId = p.exactRef ? `${p.id}::${p.exactRef}` : p.id;
      const added = ids.includes(quoteId);
      const specs = [p.brand, p.dn, p.pn].filter(Boolean).join(' · ');
      const card = document.createElement('div');
      card.className = 'bai-card';
      card.innerHTML = `
        <div class="bai-card-top">
          <a href="${esc(p.url)}" class="bai-card-name">${esc(p.name)}</a>
          ${specs ? `<span class="bai-card-specs">${esc(specs)}</span>` : ''}
        </div>
        <div class="bai-card-actions">
          <a href="${esc(p.url)}" class="bai-card-link">Fiche →</a>
          ${p.datasheet ? `<a href="${esc(p.datasheet)}" target="_blank" rel="noopener" class="bai-card-link">PDF</a>` : ''}
          <button type="button" class="bai-card-add" data-bai-add="${esc(quoteId)}" aria-pressed="${added}">${added ? '✓ Ajouté' : '+ Devis'}</button>
        </div>
      `;
      card.querySelector('.bai-card-add').addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('bismart:quote-toggle', { detail: { id: quoteId } }));
      });
      wrap.append(card);
    }
    return wrap;
  }

  function appendMessage(msg) {
    const item = document.createElement('div');
    item.className = `bai-msg bai-msg-${msg.role}`;
    const bubble = document.createElement('div');
    bubble.className = 'bai-bubble';
    if (msg.role === 'assistant') {
      bubble.innerHTML = formatReply(msg.content);
    } else {
      bubble.textContent = msg.content;
    }
    item.append(bubble);
    if (msg.role === 'assistant' && msg.products?.length) {
      const cards = renderProductCards(msg.products);
      if (cards) item.append(cards);
    }
    messagesEl.append(item);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function renderAll() {
    messagesEl.replaceChildren();
    if (!history.length) {
      appendMessage({
        role: 'assistant',
        content: 'Bonjour ! Je suis l’assistant technique Bismart. Indiquez-moi une référence (ex. `1060208`), un diamètre (`DN 25`) ou votre besoin (plancher chauffant, équilibrage, chaufferie, solaire) et je vous oriente vers les bons équipements.'
      });
      startersEl.hidden = false;
    } else {
      for (const m of history) appendMessage(m);
      startersEl.hidden = true;
    }
    const lastUser = [...history].reverse().find(m => m.role === 'user');
    if (lastUser) {
      waLink.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(`Bonjour Bismart, j’ai une question technique : ${lastUser.content}`)}`;
    }
  }

  for (const prompt of STARTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bai-starter';
    btn.textContent = prompt;
    btn.addEventListener('click', () => sendMessage(prompt));
    startersEl.append(btn);
  }

  async function sendMessage(text) {
    const clean = String(text || '').trim();
    if (!clean || isBusy) return;
    isBusy = true;
    sendBtn.disabled = true;
    input.value = '';
    startersEl.hidden = true;

    const userMsg = { role: 'user', content: clean };
    history.push(userMsg);
    saveHistory();
    appendMessage(userMsg);
    waLink.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(`Bonjour Bismart, j’ai une question technique : ${clean}`)}`;

    const typing = document.createElement('div');
    typing.className = 'bai-msg bai-msg-assistant bai-typing';
    typing.innerHTML = '<div class="bai-bubble"><span></span><span></span><span></span></div>';
    messagesEl.append(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const payload = {
        messages: history.slice(-10).map(({ role, content }) => ({ role, content }))
      };
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      typing.remove();
      if (!res.ok && !data?.reply) throw new Error(data?.error || 'Erreur serveur');
      const assistantMsg = {
        role: 'assistant',
        content: data.reply || 'Je reste à votre disposition pour toute question technique.',
        products: Array.isArray(data.products) ? data.products : []
      };
      history.push(assistantMsg);
      saveHistory();
      appendMessage(assistantMsg);
    } catch {
      typing.remove();
      appendMessage({
        role: 'assistant',
        content: 'L’assistant est momentanément indisponible. Vous pouvez explorer le /catalogue/ ou nous contacter directement sur WhatsApp au **+216 92 444 736**.'
      });
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  function setOpen(open) {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    fab.classList.toggle('is-open', open);
    if (open) {
      renderAll();
      setTimeout(() => input.focus(), 40);
    }
  }

  fab.addEventListener('click', () => setOpen(panel.hidden));
  root.querySelector('#bai-close').addEventListener('click', () => setOpen(false));
  root.querySelector('#bai-clear').addEventListener('click', () => {
    history = [];
    saveHistory();
    renderAll();
    input.focus();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    sendMessage(input.value);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      fab.focus();
    }
  });

  window.addEventListener('bismart:quote-changed', syncQuoteButtons);
  window.addEventListener('storage', syncQuoteButtons);
})();
