'use strict';
const explorerStyle=document.currentScript.src.replace('hydraulic-explorer.js','hydraulic-explorer.css');
for(const host of document.querySelectorAll('bismart-explorer')){
 const root=host.attachShadow({mode:'open'});
 const link=document.createElement('link');
 link.rel='stylesheet';
 link.href=explorerStyle;
 root.append(link,host.querySelector('template').content.cloneNode(true));
 const $=id=>root.getElementById(id);
 const diagrams=JSON.parse(host.querySelector('.circuits').textContent);
const positions=[
 [[184,109],[311,110],[313,201],[542,99],[75,113]],
 [[64,292],[305,248],[566,136],[295,51],[86,102]]
];
const short=[
 ['Cette station alimente un circuit direct, sans mélange avec l’eau de retour.','Cette station mélange une partie du retour au départ pour ajuster la température du circuit.','Le collecteur distribue l’eau vers les différents circuits de chauffage.','La vanne module le débit d’eau selon la demande de chauffage et limite le débit maximal.','Le ballon stocke l’eau chaude sanitaire. Un échangeur transfère la chaleur à l’eau du ballon.'],
 ['Les plots maintiennent les tubes en place sous la chape.','L’eau circule dans les tubes et transmet sa chaleur au sol.','Le collecteur répartit l’eau entre les boucles du plancher.','La station ajuste la température de l’eau envoyée dans le plancher.','Ce dispositif limite la température de l’eau au retour de la boucle.']
];
let system=host.dataset.system==='surface'?1:0,index=3,pro=false,paused=false;
let scale=1,x=0,y=0,drag=null;
const map=$('map'),ws=$('workspace');
const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
const part=()=>diagrams[system].parts[index];
function render(selected=3){
 press($('boiler'),!system);press($('floor'),system);
 map.innerHTML=diagrams[system].svg;
 const svg=map.querySelector('svg');
 // Adapt the base drawings to the animated paths and component markers.
 const hot=svg.querySelectorAll('.hydraulic-flow-hot');
 if(!system){
  hot[1].setAttribute('d','M232 218 V166 M232 84 V42 H450 V128 H470');
  hot[2].setAttribute('d','M356 218 V166 M356 84 V42');
  hot[2].setAttribute('stroke','#ff8d39');
  svg.querySelectorAll('text').forEach(t=>{
   if(t.textContent.startsWith('REGUMAT')){
    t.setAttribute('y',132);
    t.style.fontSize='8px';
    t.style.fill='white';
   }
  });
  svg.querySelector('rect').setAttribute('y',20);
  svg.querySelector('rect').setAttribute('height',306);
  svg.querySelectorAll('circle').forEach(c=>c.setAttribute('r',10));
  svg.querySelector('g').insertAdjacentHTML('beforeend','<rect id="valve" x="-9" y="-34" width="18" height="18" fill="#ff923c" rx="2"/>');
 }else{
  hot[0].setAttribute('d','M332 100 H368 V116 H404');
  svg.querySelectorAll('text')[3].setAttribute('x',260);
  svg.querySelector('text:last-of-type').setAttribute('x',595);
  svg.querySelectorAll('path.hydraulic-flow-cold')[1].setAttribute('d','M330 286 H538 C552 286 552 304 538 304 H126 C106 304 106 315 126 315 H572 V199 H534 V162');
  svg.querySelectorAll('path[stroke-width="5"],path[stroke-width="7"]').forEach(el=>el.remove());
  svg.querySelector('text:last-of-type').setAttribute('y',341);
  svg.querySelector('text:last-of-type').setAttribute('font-size','9');
  svg.querySelectorAll('line').forEach((l,i)=>l.classList.add(i<3?'hydraulic-flow-hot':'hydraulic-flow-cold'));
  svg.querySelectorAll('circle')[1].insertAdjacentHTML('afterend','<circle id="valve" cx="294" cy="112" r="20" fill="none" stroke="#ff923c" stroke-width="4" pathLength="100" transform="rotate(-90 294 112)"/>');
 }
 svg.querySelectorAll('path.hydraulic-flow-hot,path.hydraulic-flow-cold').forEach(pipe=>{
  const trace=pipe.cloneNode();
  trace.classList.add('stream');
  trace.setAttribute('stroke','#fff');
  trace.setAttribute('stroke-width',2.6);
  pipe.after(trace);
 });
 positions[system].forEach(([a,b],i)=>{
  const pin=document.createElement('button');pin.type='button';
  pin.className='pin';pin.textContent=i+1;
  pin.title=diagrams[system].parts[i].title;
  pin.setAttribute('aria-label',(i+1)+' · '+pin.title);
  pin.style.left=a/640*100+'%';pin.style.top=b/360*100+'%';
  pin.onclick=()=>inspect(i);
  map.append(pin);
 });
 zoom(1);inspect(selected);simulate();
}
function inspect(i){
 index=(i+5)%5;
 map.querySelectorAll('button').forEach((b,k)=>press(b,k===index));
 const frame=map.querySelector('.focus-box');
 if(frame)frame.remove();
 const [left,top,width,height]=(system?
  [[35,254,570,66],[85,258,471,53],[398,99,156,69],[250,72,88,80],[102,90,64,66]]:
  [[206,78,78,94],[330,78,78,94],[212,212,206,62],[463,86,62,63],[67,131,96,168]])[index];
 map.querySelector('svg').insertAdjacentHTML('beforeend','<rect class="focus-box" x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'" rx="10" stroke="#ff963e" stroke-dasharray="4 4" stroke-width="1.6" fill="#ff912015"/>');
 const p=part();
 $('counter').textContent='Composant  0'+(index+1)+' / 05';
 $('product').src=p.photo;$('product').alt=p.title;
 $('name').textContent=p.title;$('brand').textContent=p.brand||'Bismart';
 $('role').textContent=pro?p.role:short[system][index];
 $('technical').hidden=!pro;
 const dl=root.querySelector('dl');dl.replaceChildren();
 for(const [label,value] of [...p.specs,['Références',p.refs.length||'Sur demande']]){
  const row=document.createElement('div');
  const dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=label;dd.textContent=value;row.append(dt,dd);dl.append(row);
 }
 $('refbox').hidden=!p.refs.length;
 $('ref').replaceChildren(new Option('Gamme complète',''),...p.refs.map(r=>new Option(r,r)));
 $('pdf').href=p.pdf||'/assets/selection/'+p.id+'.pdf';
 $('pdf').title=p.pdf?'Fiche fabricant':'Fiche de sélection';
 $('pdf').setAttribute('aria-label',$('pdf').title+' PDF · '+p.title);
 sync();
}
const key='bismart-quote-v1';
function read(){
 try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a:[]}catch{return []}
}
function item(){return part().id+($('ref').value?'::'+$('ref').value:'')}
function sync(){
 const list=read(),selected=list.includes(item());

 $('detail').href='/produits/'+part().id+'/'+($('ref').value?'?reference='+encodeURIComponent($('ref').value)+'#references':'');
 $('add').textContent=selected?'✓ Voir mon devis':'+ Ajouter au devis';press($('add'),selected);
}
$('ref').onchange=sync;
$('add').onclick=()=>{
 const list=read();
 if(list.includes(item())){location.href='/contact/#quote-form';return}
 if(list.length>=100){$('note').textContent='Votre devis contient déjà 100 articles.';return}
 window.dispatchEvent(new CustomEvent('bismart:quote-add',{detail:{id:item()}}));
 sync();
};
window.addEventListener('bismart:quote-changed',sync);
window.addEventListener('storage',sync);window.addEventListener('pageshow',sync);
$('boiler').onclick=()=>{system=0;render()};
$('floor').onclick=()=>{system=1;render()};
$('prev').onclick=()=>inspect(index-1);$('next').onclick=()=>inspect(index+1);
function mode(v){pro=v;press($('pro'),v);press($('simple'),!v);$('technical').hidden=!v;$('role').textContent=v?part().role:short[system][index];if(!v){$('ref').value='';sync()}}
$('simple').onclick=()=>mode(false);$('pro').onclick=()=>mode(true);
function simulate(){
 const temp=Number($('temp').value);
 const demand=Math.max(0,Math.min(1,(temp-19)/5));
 $('setpoint').textContent=temp.toLocaleString('fr')+' °C';
 $('opening').textContent=Math.round(demand*100)+' %';
 $('flow').textContent=Math.round(demand*(system?320:700))+' l/h';
 ws.style.setProperty('--demand',demand*100+'%');
 if(system)$('valve').setAttribute('stroke-dasharray',demand*100+' 100');
 else{$('valve').setAttribute('height',18*demand);$('valve').setAttribute('y',-16-18*demand)}
 ws.classList.toggle('stopped',!demand);
 map.querySelectorAll('.stream').forEach(el=>{
  el.style.animationPlayState=paused?'paused':'running';
  el.style.animationDuration=(1/(.25+demand*1.7))+'s';
 });
 $('pause').textContent=paused?'▶':'Ⅱ';
 $('pause').title=paused?'Animer le flux':'Mettre le flux en pause';
 $('pause').setAttribute('aria-label',$('pause').title);
}
$('pause').onclick=()=>{paused=!paused;simulate()};
$('temp').oninput=simulate;
function zoom(n){
 scale=Math.min(3,Math.max(1,n));
 const w=map.offsetWidth*(scale-1)/2,h=map.offsetHeight*(scale-1)/2;
 x=Math.min(w,Math.max(-w,x));y=Math.min(h,Math.max(-h,y));
 map.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
 map.style.touchAction=scale>1?'none':'pan-y';
 map.style.cursor=scale>1?'grab':'default';
 map.querySelectorAll('button').forEach(b=>b.style.transform='translate(-50%,-50%) scale('+1/Math.sqrt(scale)+')');
 $('reset').textContent=scale*100+' %';
 $('minus').disabled=scale===1;$('plus').disabled=scale===3;
}
$('plus').onclick=()=>zoom(scale+.5);$('minus').onclick=()=>zoom(scale-.5);$('reset').onclick=()=>zoom(1);
map.onpointerdown=e=>{
 if(scale<=1||e.target.closest('button'))return;
 map.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y];map.classList.add('drag');
};
map.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];zoom(scale)}};
map.onlostpointercapture=()=>{drag=null;map.classList.remove('drag')};
function menu(open){$('menu').hidden=!open;$('layers').setAttribute('aria-expanded',String(open))}
$('layers').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{if(!e.composedPath().includes($('menu'))&&!e.composedPath().includes($('layers')))menu(false)});
$('menu').onchange=e=>ws.classList.toggle('no-'+e.target.dataset.layer,!e.target.checked);
$('full').onclick=async()=>{
 if(root.fullscreenElement){await document.exitFullscreen();return}
 if(ws.classList.contains('expanded')){ws.classList.remove('expanded');return}
 try{await ws.requestFullscreen()}catch{ws.classList.add('expanded')}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);ws.classList.remove('expanded')}});
function openPart(){
 const number=Number(host.dataset.part);
 if(number>=1&&number<=5){system=0;render(number-1)}
 else render();
}
host.addEventListener('select-part',openPart);
openPart();
}
