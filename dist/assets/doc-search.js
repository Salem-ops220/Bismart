(() => {
  'use strict';
  const field = document.querySelector('#doc-search');
  if (!field) return;

  const normalize = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const compact = text => normalize(text).replace(/[^a-z0-9]+/g, '');
  const groups = [...document.querySelectorAll('[data-sheet-group]')];
  const brandBtns = [...document.querySelectorAll('[data-doc-brand]')];
  const catBtns = [...document.querySelectorAll('[data-doc-cat]')];
  const exampleBtns = [...document.querySelectorAll('[data-doc-example]')];
  const countEl = document.querySelector('#doc-count');
  const emptyEl = document.querySelector('#doc-empty');
  const clearSearchBtn = document.querySelector('#doc-search-clear');
  const resetAllBtn = document.querySelector('#doc-reset-all');
  const emptyResetBtn = document.querySelector('#doc-empty-reset');

  let activeBrand = '';
  let activeCat = '';

  function syncUrl() {
    const url = new URL(location.href);
    const q = field.value.trim();
    if (q) url.searchParams.set('recherche', q); else url.searchParams.delete('recherche');
    if (activeBrand) url.searchParams.set('marque', activeBrand); else url.searchParams.delete('marque');
    if (activeCat) url.searchParams.set('categorie', activeCat); else url.searchParams.delete('categorie');
    history.replaceState(null, '', url);
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    field.value = p.get('recherche') || '';
    const b = p.get('marque') || '';
    activeBrand = brandBtns.some(btn => btn.dataset.docBrand === b) ? b : '';
    const c = p.get('categorie') || '';
    activeCat = catBtns.some(btn => btn.dataset.docCat === c) ? c : '';
  }

  function apply(writeUrl = true) {
    const raw = field.value.trim();
    const words = normalize(raw).split(/\s+/).filter(Boolean);
    const compactWords = words.map(w => w.replace(/[^a-z0-9]+/g, '')).filter(Boolean);
    let total = 0;

    brandBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.docBrand === activeBrand)));
    catBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.docCat === activeCat)));

    for (const group of groups) {
      const groupCat = group.dataset.sheetGroup;
      const catMatch = !activeCat || groupCat === activeCat;
      let matches = 0;
      for (const row of group.querySelectorAll('[data-document]')) {
        const terms = normalize(row.dataset.terms);
        const termsCompact = compact(row.dataset.terms);
        const rowBrand = row.dataset.docBrandVal || '';
        const brandMatch = !activeBrand || rowBrand.split(' · ').includes(activeBrand);
        const textMatch = words.every((w, i) => terms.includes(w) || (compactWords[i] && termsCompact.includes(compactWords[i])));
        const visible = catMatch && brandMatch && textMatch;
        row.hidden = !visible;
        if (visible) matches++;
      }
      group.hidden = matches === 0;
      const badge = group.querySelector('[data-group-count]');
      if (badge) badge.textContent = matches + (matches === 1 ? ' document' : ' documents');
      total += matches;
    }

    if (countEl) countEl.innerHTML = `<strong>${total}</strong> document${total === 1 ? '' : 's'} ${raw || activeBrand || activeCat ? 'correspondant' + (total === 1 ? '' : 's') : 'disponibles'}`;
    if (emptyEl) emptyEl.hidden = total > 0;
    if (clearSearchBtn) clearSearchBtn.hidden = !raw;
    if (resetAllBtn) resetAllBtn.hidden = !(raw || activeBrand || activeCat);
    if (writeUrl) syncUrl();
  }

  function resetAll() {
    field.value = '';
    activeBrand = '';
    activeCat = '';
    apply();
    field.focus();
  }

  field.addEventListener('input', () => apply());
  clearSearchBtn?.addEventListener('click', () => { field.value = ''; apply(); field.focus(); });
  resetAllBtn?.addEventListener('click', resetAll);
  emptyResetBtn?.addEventListener('click', resetAll);

  brandBtns.forEach(btn => btn.addEventListener('click', () => {
    activeBrand = btn.dataset.docBrand;
    apply();
  }));
  catBtns.forEach(btn => btn.addEventListener('click', () => {
    activeCat = btn.dataset.docCat;
    apply();
  }));
  exampleBtns.forEach(btn => btn.addEventListener('click', () => {
    field.value = btn.dataset.docExample;
    apply();
    field.focus();
  }));

  window.addEventListener('popstate', () => { readUrl(); apply(false); });
  readUrl();
  apply(false);
})();
