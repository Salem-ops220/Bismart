import {normalize,parseQuery} from './catalogue-search.js';
const search=document.querySelector('#variant-search'),rows=[...document.querySelectorAll('[data-reference]')],status=document.querySelector('#variant-status');
const params=new URLSearchParams(location.search),ref=params.get('reference'),query=params.get('recherche');
if(search){search.value=ref||query||'';function filter(){const parsed=parseQuery(search.value),words=parsed.words.filter((w,i,a)=>!(['dn','pn'].includes(w)||((a[i-1]==='dn'||a[i-1]==='pn')&&/^\d+$/.test(w))));let count=0;for(const row of rows){const text=normalize(row.textContent),compact=text.replace(/\s/g,'');const attrs=JSON.parse(row.dataset.attributes||'{}');row.hidden=Boolean((parsed.dn&&!attrs.DN?.includes(parsed.dn))||(parsed.pn&&!attrs.PN?.includes(parsed.pn)))||!words.every(w=>text.includes(w)||compact.includes(w));if(!row.hidden)count++;row.classList.toggle('reference-highlight',Boolean(ref&&row.dataset.reference===ref));}status.textContent=`${count} référence${count===1?'':'s'} affichée${count===1?'':'s'}`;}search.addEventListener('input',filter);filter();}

const preview = document.querySelector('.product-image-preview');
if (preview) {
 const frame = preview.querySelector('.zoom-frame');
 function magnify(event) {
  if (event.pointerType === 'touch') return;
  const bounds = frame.getBoundingClientRect();
  frame.style.setProperty('--zoom-x', ((event.clientX - bounds.left) / bounds.width * 100) + '%');
  frame.style.setProperty('--zoom-y', ((event.clientY - bounds.top) / bounds.height * 100) + '%');
  preview.classList.add('is-magnified');
 }
 frame.addEventListener('pointermove', magnify);
 frame.addEventListener('pointerenter', magnify);
 for (const event of ['pointerleave','pointercancel','click']) {
  frame.addEventListener(event, () => preview.classList.remove('is-magnified'));
 }

 const dialog = document.querySelector('.lightbox');
 const photo = dialog.querySelector('#lightbox-image');
 const viewport = document.createElement('div');
 viewport.className = 'photo-viewport';
 viewport.tabIndex = 0;
 viewport.setAttribute('role','region');
 viewport.setAttribute('aria-label','Photographie du produit');
 photo.before(viewport);
 viewport.append(photo);
 dialog.classList.add('product-photo-dialog');
 const toggle = document.createElement('button');
 toggle.type = 'button';
 toggle.className = 'photo-zoom-toggle';
 dialog.querySelector('.close-lightbox').before(toggle);
 function setZoom(enlarged) {
  if (enlarged) {
   const width = photo.getBoundingClientRect().width;
   if (!width) return;
   viewport.style.width = width + 'px';
   viewport.style.setProperty('--enlarged-width', width * 2 + 'px');
  } else {
   viewport.style.removeProperty('width');
  }
  viewport.classList.toggle('is-enlarged', enlarged);
  toggle.textContent = enlarged ? 'Réduire' : 'Zoom ×2';
  toggle.setAttribute('aria-pressed', String(enlarged));
  viewport.scrollLeft = enlarged ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0;
  viewport.scrollTop = enlarged ? (viewport.scrollHeight - viewport.clientHeight) / 2 : 0;
  if (enlarged) viewport.focus();
 }
 toggle.addEventListener('click', () => setZoom(!viewport.classList.contains('is-enlarged')));
 dialog.addEventListener('close', () => setZoom(false));
 setZoom(false);
}
