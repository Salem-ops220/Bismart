import {calculate,screen,tubes} from './math.mjs';
import {report} from './report.mjs';
const $=id=>document.getElementById(id);
const fmt=(x,d=2)=>x.toLocaleString('fr-FR',{maximumFractionDigits:x>0&&x<.01?7:d});
const presets={rad:[12,70,50,15,.8],floor:[6,40,35,10,.6],network:[45,75,55,20,1.2]};
const fields=[['input','Puissance thermique','kW'],['depart','Départ','°C'],['retour','Retour','°C'],['pressure','Δp de la vanne','kPa'],['speed','Vitesse cible','m/s']];
let mode='power',model,products=[],matches=[],failed=false;
for(const [id,label,unit] of fields){
 const el=document.createElement('label');
 el.innerHTML='<span>'+label+'</span><span class="value"><input id="'+id+'" inputmode="decimal" autocomplete="off" maxlength="13" aria-label="'+label+' ('+unit+')"><span>'+unit+'</span></span>';
 $('fields').append(el);
 $(id).oninput=()=>{$('preset').value='custom';refresh()};
}
function preset(){
 const values=presets[$('preset').value];if(!values)return;
 fields.forEach(([id],i)=>$(id).value=String(values[i]).replace('.',','));
 if(mode==='flow'){
  const [input,depart,retour,pressure,speed]=values;
  const result=calculate({mode:'power',fluid:$('fluid').value,input,depart,retour,pressure,speed});
  $('input').value=String(+(result.flow*1000).toFixed(4)).replace('.',',');
 }
 refresh();
}
function switchMode(m){
 if(mode===m)return;
 mode=m;
 const byPower=m==='power',label=byPower?'Puissance thermique':'Débit volumique',unit=byPower?'kW':'l/h';
 $('byPower').setAttribute('aria-pressed',byPower);$('byFlow').setAttribute('aria-pressed',!byPower);
 $('fields').firstChild.firstChild.textContent=label;
 $('input').nextElementSibling.textContent=unit;
 $('input').setAttribute('aria-label',label+' ('+unit+')');
 $('input').value=model?String(+(byPower?model.power:model.flow*1000).toFixed(3)).replace('.',','):'';
 refresh();
}
$('byPower').onclick=()=>switchMode('power');$('byFlow').onclick=()=>switchMode('flow');
$('preset').onchange=preset;
$('reset').onclick=()=>{for(const [id,,,value] of extra)$(id).value=value;$('tube').value='auto';$('fluid').value='Water0';switchMode('power');$('preset').value='rad';preset()};
function graph(m){
 $('chart').style.visibility='visible';const svg=$('chart'),q=m.mode==='power';
 const lo=m.delta*.5,hi=m.delta*1.5;
 const y=d=>q?m.delta/d:d/m.delta;
 const pos=d=>143-y(d)*(q?60:80);
 const pts=Array.from({length:101},(_,i)=>[8+5.64*i,pos(lo+(hi-lo)*i/100)]);
 const line=pts.map(([x,v])=>x+' '+v).join(' L');
 svg.setAttribute('tabindex','0');
 svg.setAttribute('role','slider');
 svg.setAttribute('aria-label','Comparer les écarts de température, flèches gauche et droite');
 svg.setAttribute('aria-valuemin',lo);svg.setAttribute('aria-valuemax',hi);
 svg.innerHTML='<defs><linearGradient id="fade" x2="0%" y2="100%"><stop stop-color="#ff872a" stop-opacity=".32"/><stop offset="1" stop-color="#ff872a" stop-opacity=".01"/></linearGradient></defs>'+
 [23,63,103,143].map(y=>'<path stroke="#314350" stroke-dasharray="4 5" d="M8 '+y+'H572"/>').join('')+
 '<path d="M'+line+'V143H8Z" fill="url(#fade)"/><path d="M'+line+'" fill="none" stroke="#ff8b35" stroke-width="3"/>'+
 '<g id="marker"><path stroke="#ffb179" stroke-dasharray="4 4"/><circle r="12" fill="#ff852c44"/><circle r="6" fill="#ff872a" stroke="#fff" stroke-width="2"/></g>'+
 [0,1,2,3,4].map(i=>'<text x="'+(8+141*i)+'" y="160" text-anchor="'+(i===0?'start':i===4?'end':'middle')+'">'+fmt(lo+(hi-lo)*i/4)+'</text>').join('');
 let frac=.5;
 function compare(f){
  frac=Math.min(1,Math.max(0,f));
  const d=lo+frac*(hi-lo),x=8+564*frac;
  const val=fmt(y(d)*(q?m.flow*1000:m.power),q?1:2)+(q?' l/h':' kW');
  $('marker').querySelector('path').setAttribute('d','M'+x+' 18V143');
  for(const dot of $('marker').querySelectorAll('circle')){dot.setAttribute('cx',x);dot.setAttribute('cy',pos(d))}
  const summary='ΔT '+fmt(d)+' K   →   '+val;
  $('graphTitle').textContent=summary;
  svg.setAttribute('aria-valuenow',d);svg.setAttribute('aria-valuetext',summary);
 }
 svg.onpointermove=svg.onpointerdown=e=>{const b=svg.getBoundingClientRect();compare(((e.clientX-b.left)*580/b.width-8)/564)};
 svg.onpointerleave=svg.onblur=()=>compare(.5);
 svg.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
   e.preventDefault();compare(e.key==='Home'?0:e.key==='End'?1:frac+(e.key==='ArrowRight' ? .025 : -.025));
  }
 };
 compare(.5);
}
const extra=[['length','Longueur totale','m','30'],['rough','Rugosité','mm','0,007'],['zeta','Somme Σζ','—','0'],['outer','Ø extérieur','mm','20'],['wall','Épaisseur','mm','2']];
for(const [key,label] of [['MPG','Propylène glycol'],['MEG','Éthylène glycol']]){
 for(const pct of [10,20,30,40,50])$('fluid').add(new Option(label+' · '+pct+' %',key+pct));
}
tubes.forEach(([od,e],i)=>$('tube').add(new Option(od+' × '+e+' mm',i)));
$('tube').add(new Option('Dimensions manuelles','manual'));
for(const [id,label,unit,initial] of extra){
 const row=document.createElement('label');
 row.innerHTML=label+'<span class="value"><input id="'+id+'" inputmode="decimal" maxlength="12" value="'+initial+'"><span>'+unit+'</span></span>';
 $('extra').append(row);$(id).oninput=refresh;
}
$('edit').onclick=()=>{document.querySelector('.advanced').open=true;$('tube').focus();$('tube').scrollIntoView({block:'center'})};
$('tube').onchange=$('fluid').onchange=refresh;
function showReadings(){
 $('readings').replaceChildren();$('alerts').textContent='';$('fluidStats').textContent='';
 if(!model)return;
 const m=model,p=m.pipe;
 const rows=p?[['Tube · ext. × ép.',fmt(p.od)+' × '+fmt(p.e)+' mm'],['Ø intérieur réel',fmt(p.id)+' mm'],['Vitesse réelle',fmt(p.v)+' m/s'],['Reynolds',fmt(p.re,0)],['Perte linéique',fmt(p.linear,1)+' Pa/m'],['Perte du tronçon',fmt(p.loss)+' kPa']]:[];
 for(const [label,value] of rows){
  const el=document.createElement('div');el.textContent=label;
  const b=document.createElement('strong');b.textContent=value;el.append(b);$('readings').append(el);
 }
 $('fluidStats').textContent=$('fluid').selectedOptions[0].text+' à '+fmt(m.mean)+' °C · Masse volumique '+fmt(m.rho,1)+' kg/m³ · Cp '+fmt(m.cp/1000,3)+' kJ/(kg·K) · Viscosité '+fmt(m.mu,3)+' mPa·s'+(p?' · '+fmt(m.length)+' m, Σζ '+fmt(m.zeta):'');
 $('alerts').textContent=m.warnings.join(' ');
}
function cards(){
 const box=$('matches'),excluded=$('excluded');
 box.replaceChildren();excluded.replaceChildren();
 const all=model?screen(products,model):[];
 matches=all.filter(v=>v.ok);
 $('summary').textContent=!model?'Corrigez les entrées.':failed?'Catalogue indisponible.':!products.length?'Chargement…':model.fluid!=='Water0'?'Étude fabricant requise pour les mélanges glycolés.':!all.length?'Débit hors des plages examinées.':!matches.length?'Aucune vanne présélectionnée à '+fmt(model.pressure)+' kPa. Vérifiez la pression disponible.':matches.length+' gamme'+(matches.length>1?'s':'')+' en présélection à '+fmt(model.flow*1000,1)+' l/h et '+fmt(model.pressure)+' kPa.';
 for(const v of all){
  const source=document.createElement('a');source.href=v.pdf+'#page='+v.page;source.target='_blank';source.rel='noopener';source.textContent='Fiche p. '+v.page+' ↗';
  if(!v.ok){
   const row=document.createElement('div');
   row.textContent=v.name+' · '+v.ref+' — '+(model.pressure<v.min?'Seuil prudent '+v.min:'Maximum '+v.max)+' kPa. ';
   row.append(source);excluded.append(row);continue;
  }
  const card=document.createElement('article'),link=document.createElement('a');link.className='match';link.href='/produits/'+v.id+'/?reference='+encodeURIComponent(v.ref)+'#references';
  const img=document.createElement('img');img.src=v.img;img.alt='';
  const title=document.createElement('div');title.textContent=v.name+' ↗';
  const sub=document.createElement('small');sub.textContent=v.brand+' · '+v.ref;
  const line=document.createElement('small');line.textContent=fmt(v.lo)+' – '+fmt(v.hi)+' l/h';
  const pressure=document.createElement('small');pressure.textContent='Δp filtrée '+v.min+' – '+v.max+' kPa';
  title.append(sub,line,pressure);link.append(img,title);card.append(link,source);box.append(card)
 }
}
function refresh(){
 const q=mode==='power';
 $('headline').textContent=q?'Débit nécessaire':'Puissance échangée';
 $('unit').textContent=q?'l/h':'kW';
 try{
  const params={mode,fluid:$('fluid').value,tube:$('tube').value};
  for(const [id] of extra){
   $(id).closest('label').hidden=['outer','wall'].includes(id)&&params.tube!=='manual';
   const raw=$(id).value.trim().replace(',','.');
   params[id]=/^(?:[0-9]+[.]?[0-9]*|[.][0-9]+)$/.test(raw)?Number(raw):NaN;
  }
  for(const [id] of fields){
   const str=$(id).value.trim().replace(',','.');
   params[id]=/^-?(?:\d+\.?\d*|\.\d+)$/.test(str)?Number(str):NaN;
  }
  model=calculate(params);
  const m=model;
  $('result').textContent=fmt(q?m.flow*1000:m.power,q?1:2);
  $('equiv').textContent=q?fmt(m.flow,4)+' m³/h   ·   '+fmt(m.flow*1000/60)+' l/min':fmt(m.power*1000,1)+' W   ·   '+fmt(m.flow,4)+' m³/h';
  $('kv').textContent=fmt(m.kv)+' m³/h';$('diam').textContent=fmt(m.bore,1)+' mm';
  $('delta').textContent='ΔT  '+fmt(m.delta)+' K';
  $('warning').textContent='';$('warning').hidden=true;graph(m);
 }catch(e){
  model=null;$('warning').textContent=e.message;$('warning').hidden=false;
  for(const id of ['result','equiv','kv','diam','delta','graphTitle'])$(id).textContent='—';
  $('chart').replaceChildren();
  $('chart').onpointermove=$('chart').onpointerdown=$('chart').onpointerleave=$('chart').onblur=$('chart').onkeydown=null;
  $('chart').removeAttribute('tabindex');$('chart').style.visibility='hidden';
 }
 $('download').disabled=!model;showReadings();cards();
}
$('download').onclick=()=>{if(model)report(model,matches)};
preset();
fetch('./valves.json').then(r=>r.json()).then(data=>{products=data;cards()}).catch(()=>{failed=true;cards()});

