(() => {
  'use strict';

  const THREADS_KEY = 'bismart-ai-threads-v1';
  const WIDGET_KEY = 'bismart-ai-chat-v1';
  const QUOTE_KEY = 'bismart-quote-v1';
  const WA_NUM = '21692444736';

  const $ = s => document.querySelector(s);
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

  const getQuoteIds = () => {
    try {
      const p = JSON.parse(localStorage.getItem(QUOTE_KEY) || '[]');
      return Array.isArray(p) ? p : [];
    } catch { return []; }
  };

  let threads = [];
  try {
    const saved = JSON.parse(localStorage.getItem(THREADS_KEY) || '[]');
    if (Array.isArray(saved)) threads = saved.slice(0, 12);
  } catch {}

  // Import active session conversation from the floating widget if user expanded to /assistant/
  let activeId = null;
  try {
    const widgetMsgs = JSON.parse(sessionStorage.getItem(WIDGET_KEY) || '[]');
    if (Array.isArray(widgetMsgs) && widgetMsgs.length) {
      const firstUser = widgetMsgs.find(m => m.role === 'user')?.content || 'Conversation Bismart';
      const existing = threads.find(t => t.messages?.length === widgetMsgs.length && t.title === firstUser.slice(0, 48));
      if (existing) {
        activeId = existing.id;
      } else {
        const imported = { id: 't_' + Date.now(), title: firstUser.slice(0, 48), updatedAt: Date.now(), messages: widgetMsgs };
        threads.unshift(imported);
        threads = threads.slice(0, 12);
        activeId = imported.id;
      }
      sessionStorage.removeItem(WIDGET_KEY);
    }
  } catch {}

  const saveThreads = () => {
    try { localStorage.setItem(THREADS_KEY, JSON.stringify(threads.slice(0, 12))); } catch {}
  };

  const getActive = () => threads.find(t => t.id === activeId) || null;

  const sidebar = $('#ai-sidebar');
  const sideToggle = $('#ai-sidebar-toggle');
  const sideClose = $('#ai-side-close');
  const newBtn = $('#ai-new-chat');
  const historyList = $('#ai-history-list');
  const historyEmpty = $('#ai-history-empty');
  const welcomeEl = $('#ai-welcome');
  const streamEl = $('#ai-stream');
  const threadEl = $('#ai-thread');
  const composer = $('#ai-composer');
  const textarea = $('#ai-textarea');
  const sendBtn = $('#ai-send-btn');
  const sideQuoteCount = $('#ai-side-quote-count');
  const sideWa = $('#ai-side-wa');

  let isBusy = false;

  function syncQuoteUi() {
    const ids = getQuoteIds();
    if (sideQuoteCount) sideQuoteCount.textContent = String(ids.length);
    document.querySelectorAll('[data-ai-add]').forEach(btn => {
      const added = ids.includes(btn.dataset.aiAdd);
      btn.setAttribute('aria-pressed', String(added));
      btn.textContent = added ? '✓ Ajouté au devis' : '+ Ajouter au devis';
    });
  }

  function renderHistory() {
    historyList.replaceChildren();
    historyEmpty.hidden = threads.length > 0;
    for (const t of threads) {
      const li = document.createElement('li');
      li.className = t.id === activeId ? 'is-active' : '';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'ai-history-open';
      openBtn.textContent = t.title || 'Conversation';
      openBtn.addEventListener('click', () => {
        activeId = t.id;
        renderHistory();
        renderMessages();
        setSidebar(false);
      });
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ai-history-del';
      delBtn.setAttribute('aria-label', `Supprimer : ${t.title}`);
      delBtn.textContent = '×';
      delBtn.addEventListener('click', e => {
        e.stopPropagation();
        threads = threads.filter(x => x.id !== t.id);
        if (activeId === t.id) activeId = null;
        saveThreads();
        renderHistory();
        renderMessages();
      });
      li.append(openBtn, delBtn);
      historyList.append(li);
    }
  }

  function renderCards(products) {
    if (!products?.length) return null;
    const grid = document.createElement('div');
    grid.className = 'ai-cards-grid';
    const ids = getQuoteIds();
    for (const p of products) {
      const quoteId = p.exactRef ? `${p.id}::${p.exactRef}` : p.id;
      const added = ids.includes(quoteId);
      const specs = [p.brand, p.dn, p.pn].filter(Boolean).join(' · ');
      const card = document.createElement('article');
      card.className = 'ai-prod-card';
      card.innerHTML = `
        <div class="ai-prod-top">
          <span class="ai-prod-cat">${esc(p.category || 'Catalogue Bismart')}</span>
          <a href="${esc(p.url)}" class="ai-prod-name">${esc(p.name)}</a>
          ${specs ? `<span class="ai-prod-specs">${esc(specs)}</span>` : ''}
        </div>
        <div class="ai-prod-actions">
          <a href="${esc(p.url)}" class="ai-prod-link">Voir la fiche →</a>
          ${p.datasheet ? `<a href="${esc(p.datasheet)}" target="_blank" rel="noopener" class="ai-prod-link">PDF</a>` : ''}
          <button type="button" class="ai-prod-add" data-ai-add="${esc(quoteId)}" aria-pressed="${added}">${added ? '✓ Ajouté au devis' : '+ Ajouter au devis'}</button>
        </div>
      `;
      card.querySelector('.ai-prod-add').addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('bismart:quote-toggle', { detail: { id: quoteId } }));
      });
      grid.append(card);
    }
    return grid;
  }

  function appendRow(msg) {
    const row = document.createElement('div');
    row.className = `ai-row ai-row-${msg.role}`;
    if (msg.role === 'user') {
      const bubble = document.createElement('div');
      bubble.className = 'ai-user-bubble';
      bubble.textContent = msg.content;
      row.append(bubble);
    } else {
      const avatar = document.createElement('div');
      avatar.className = 'ai-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = 'B';
      const body = document.createElement('div');
      body.className = 'ai-assistant-body';
      const text = document.createElement('div');
      text.className = 'ai-assistant-text';
      text.innerHTML = formatReply(msg.content);
      body.append(text);
      if (msg.products?.length) {
        const cards = renderCards(msg.products);
        if (cards) body.append(cards);
      }
      const tools = document.createElement('div');
      tools.className = 'ai-msg-tools';
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'ai-tool-btn';
      copyBtn.textContent = 'Copier';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msg.content);
          copyBtn.textContent = '✓ Copié';
          setTimeout(() => { copyBtn.textContent = 'Copier'; }, 1800);
        } catch {}
      });
      tools.append(copyBtn);
      body.append(tools);
      row.append(avatar, body);
    }
    streamEl.append(row);
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  function renderMessages() {
    streamEl.replaceChildren();
    const active = getActive();
    if (!active || !active.messages.length) {
      welcomeEl.hidden = false;
      return;
    }
    welcomeEl.hidden = true;
    for (const m of active.messages) appendRow(m);
    const lastUser = [...active.messages].reverse().find(m => m.role === 'user');
    if (lastUser && sideWa) {
      sideWa.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(`Bonjour Bismart, j’ai une question technique : ${lastUser.content}`)}`;
    }
  }

  async function sendPrompt(rawText) {
    const clean = String(rawText || '').trim();
    if (!clean || isBusy) return;
    isBusy = true;
    sendBtn.disabled = true;
    textarea.value = '';
    autoResize();

    let active = getActive();
    if (!active) {
      active = { id: 't_' + Date.now(), title: clean.slice(0, 48), updatedAt: Date.now(), messages: [] };
      threads.unshift(active);
      activeId = active.id;
    }
    welcomeEl.hidden = true;

    const userMsg = { role: 'user', content: clean };
    active.messages.push(userMsg);
    active.updatedAt = Date.now();
    saveThreads();
    renderHistory();
    appendRow(userMsg);
    if (sideWa) {
      sideWa.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(`Bonjour Bismart, j’ai une question technique : ${clean}`)}`;
    }

    const typing = document.createElement('div');
    typing.className = 'ai-row ai-row-assistant ai-row-typing';
    typing.innerHTML = '<div class="ai-avatar" aria-hidden="true">B</div><div class="ai-assistant-body"><div class="ai-typing-dots"><span></span><span></span><span></span></div></div>';
    streamEl.append(typing);
    threadEl.scrollTop = threadEl.scrollHeight;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: active.messages.slice(-10).map(({ role, content }) => ({ role, content }))
        })
      });
      const data = await res.json();
      typing.remove();
      if (!res.ok && !data?.reply) throw new Error(data?.error || 'Erreur serveur');
      const assistantMsg = {
        role: 'assistant',
        content: data.reply || 'Je reste à votre disposition pour toute question technique.',
        products: Array.isArray(data.products) ? data.products : []
      };
      active.messages.push(assistantMsg);
      active.updatedAt = Date.now();
      saveThreads();
      appendRow(assistantMsg);
    } catch {
      typing.remove();
      appendRow({
        role: 'assistant',
        content: 'L’assistant est momentanément indisponible. Vous pouvez consulter le /catalogue/ ou nous écrire sur WhatsApp au **+216 92 444 736**.'
      });
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      textarea.focus();
    }
  }

  function autoResize() {
    textarea.style.height = 'auto';
    const next = Math.min(textarea.scrollHeight, 160);
    textarea.style.height = next + 'px';
    textarea.style.overflowY = textarea.scrollHeight > 160 ? 'auto' : 'hidden';
  }

  function setSidebar(open) {
    sidebar?.classList.toggle('is-open', open);
    sideToggle?.setAttribute('aria-expanded', String(open));
  }

  sideToggle?.addEventListener('click', () => setSidebar(!sidebar.classList.contains('is-open')));
  sideClose?.addEventListener('click', () => setSidebar(false));
  newBtn?.addEventListener('click', () => {
    activeId = null;
    renderHistory();
    renderMessages();
    setSidebar(false);
    textarea.focus();
  });

  document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
    btn.addEventListener('click', () => sendPrompt(btn.dataset.aiPrompt));
  });

  textarea.addEventListener('input', autoResize);
  textarea.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(textarea.value);
    }
  });
  composer.addEventListener('submit', e => {
    e.preventDefault();
    sendPrompt(textarea.value);
  });

  window.addEventListener('bismart:quote-changed', syncQuoteUi);
  window.addEventListener('storage', syncQuoteUi);

  renderHistory();
  renderMessages();
  syncQuoteUi();
  textarea.focus();
})();
