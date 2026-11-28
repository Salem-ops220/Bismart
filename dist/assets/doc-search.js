const field = document.querySelector('#doc-search');
if (field) {
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const groups = [...document.querySelectorAll('[data-sheet-group]')];
  field.addEventListener('input', () => {
    const words = normalize(field.value).trim().split(/\s+/);
    let count = 0;
    for (const group of groups) {
      let matches = 0;
      for (const row of group.querySelectorAll('[data-document]')) {
        const terms = normalize(row.dataset.terms);
        row.hidden = !words.every(word => terms.includes(word));
        if (!row.hidden) matches++;
      }
      group.hidden = matches === 0;
      const link = document.querySelector('.library-aside a[href="#' + group.id + '"]');
      if (link) link.hidden = group.hidden;
      count += matches;
    }
    document.querySelector('#doc-count').textContent = count + (count === 1 ? ' document' : ' documents');
    document.querySelector('#doc-empty').hidden = count > 0;
  });
}
