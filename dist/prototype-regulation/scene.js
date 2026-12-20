import * as T from './build/three.module.min.js';
const $=s=>document.getElementById(s),host=$('scene');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('load').textContent='WebGL indisponible';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
host.prepend(renderer.domElement);
const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,6,-6,.1,120);
const V=(...a)=>new T.Vector3(...a);
const mat=(color,metalness=.15,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
const brass=mat(0xe69f49,.54,.26),gold=mat(0xffcf83,.46),steel=mat(0xafc1cb,.52,.27),white=mat(0xf0f4f6),dark=mat(0x20303f),black=mat(0x10191f),supply=mat(0xff4819,.18),back=mat(0x008deb,.18),slate=mat(0x293c4a),cap=mat(0xf57b21);
const lightMat=c=>new T.MeshBasicMaterial({color:c});
const dotHot=lightMat(0xffedc4),dotCool=lightMat(0xb9f6ff);
scene.add(new T.HemisphereLight(0xeef6ff,0x98a3ad,1.55));
for(const [x,y,z,i,c] of [[-5,10,6,2.1,0xfff5e5],[4,6,-6,2,0xc4e1ff],[7,2,5,.8,0xffffff]]){
 const light=new T.DirectionalLight(c,i);light.position.set(x,y,z);scene.add(light);
}
const grid=new T.GridHelper(70,70,0x7893a6,0x7893a6);grid.material.transparent=true;grid.material.opacity=.14;grid.position.y=-.43;scene.add(grid);
const boxGeo=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,10);
const shapes=new Map();
let owner=null;
const picks=[];
function mesh(geo,m,x,y,z){
 const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);scene.add(obj);
 if(owner){obj.userData.pick=owner;picks.push(obj)}
 return obj
}
function box(x,y,z,w,h,d,m){const b=mesh(boxGeo,m,x,y,z);b.scale.set(w,h,d);return b}
function cylinder(x,y,z,r,h,m,axis='y',n=24){
 if(!shapes.has(n))shapes.set(n,new T.CylinderGeometry(1,1,1,n));
 const b=mesh(shapes.get(n),m,x,y,z);b.scale.set(r,h,r);
 if(axis==='z')b.rotation.x=Math.PI/2;
 if(axis==='x')b.rotation.z=Math.PI/2;
 return b
}
function ball(x,y,z,r,m){const b=mesh(sphere,m,x,y,z);b.scale.setScalar(r);return b}
const flows=[];
function pipe(points,material,r,zone=-1){
 const pts=points.map(p=>V(...p)),path=new T.CurvePath();
 let prev=pts[0];
 for(let k=1;k<pts.length;k++){
  const q=pts[k];
  if(k===pts.length-1){path.add(new T.LineCurve3(prev,q));break}
  const radius=Math.min(.26,prev.distanceTo(q)*.45,q.distanceTo(pts[k+1])*.45);
  const a=q.clone().lerp(prev,radius/prev.distanceTo(q)),b=q.clone().lerp(pts[k+1],radius/q.distanceTo(pts[k+1]));
  path.add(new T.LineCurve3(prev,a));path.add(new T.QuadraticBezierCurve3(a,q,b));
  prev=b;
 }
 mesh(new T.TubeGeometry(path,Math.ceil(path.getLength()*10),r,12,false),material,0,0,0);
 const count=Math.ceil(path.getLength()/1.25),dots=[];
 for(let i=0;i<count;i++)dots.push(ball(0,0,0,r*1.075,material===supply?dotHot:dotCool));
 flows.push({dots,path,zone,progress:0,length:path.getLength()});
}
// A low equipment base with a brushed rim and four anchor points.
box(0,-.22,.35,14.2,.27,7.7,black);
box(0,-.06,.35,14.3,.10,7.76,slate);
for(let x of [-6.87,6.87])for(let z of [-3.27,3.98])cylinder(x,.003,z,.075,.05,steel,'y',6);
for(let x=-6.5;x<=6.5;x+=.5)box(x,.001,4.05,.018,.009,Number.isInteger(x)?.21:.1,steel);
// Generic heat source: the two distribution headers terminate separately.
box(-6.26,.09,.32,1.22,.18,1.65,black);
box(-6.26,1.37,.32,1.15,2.46,1.43,steel);
box(-6.26,1.39,1.045,1.10,2.37,.07,white);
box(-6.26,2.62,.32,1.18,.09,1.48,white);
box(-6.26,1.94,1.093,.90,.53,.045,dark);
box(-6.36,1.95,1.125,.44,.24,.035,lightMat(0x6edbff));
cylinder(-5.98,1.95,1.14,.117,.08,steel,'z');
for(let k=0;k<5;k++)box(-6.26,.39+k*.085,1.088,.79,.032,.02,dark);
for(let k=0;k<6;k++)box(-6.26,2.675,.07+k*.12,.80,.013,.046,dark);
for(const [a,y] of [[-6.02,1.12],[-6.54,.56]])cylinder(a,y,1.16,.18,.19,brass,'z',6);
pipe([[-6.02,1.12,1.15],[-6.02,1.12,2.42],[4.8,1.12,2.42]],supply,.15);
pipe([[5.85,.56,3.24],[-6.54,.56,3.24],[-6.54,.56,1.15]],back,.15);
for(const [x,y,z] of [[4.8,1.12,2.42],[5.85,.56,3.24]]){
 cylinder(x,y,z,.19,.15,brass,'x',6);
 cylinder(x+.1,y,z,.165,.08,gold,'x')
}
for(const x of [-5.65,-2,1.6,4.25])for(const [y,z] of [[1.12,2.42],[.56,3.24]]){
 box(x,y/2,z,.09,y,.09,steel);box(x,.04,z,.38,.08,.38,dark);
 cylinder(x,y,z,.18,.12,steel,'x');
}
const actuators=[],panels=[],pinPoints=[],tags=[],pins=[];
for(let i=0;i<3;i++){
 const x=-3.9+i*4.23,a=x-1.35,b=x+1.35;
 const panelMat=mat(0xedf3f6);panels.push(panelMat);
 owner={zone:i,kind:2};
 // Two headers, fins, ribs and brackets on each radiator.
 box(x,.014,-1.15,3.3,.025,1.05,dark);
 for(const dx of [-1.04,1.04]){
  box(x+dx,.49,-1.35,.16,.96,.18,steel);box(x+dx,.06,-1.35,.52,.12,.8,steel);
 }
 for(const y of [1.01,2.93])cylinder(x,y,-1.45,.14,2.85,steel,'x');
 box(x,1.96,-1.5,2.84,1.98,.29,steel);
 for(let j=0;j<17;j++){
  const u=x+(j-8)*.165;
  box(u,1.98,-1.33,.14,2.1,.36,panelMat);
  cylinder(u,1.97,-1.15,.049,1.85,white,'y',10);
 }
 for(const y of [.93,3.02])box(x,y,-1.33,2.9,.11,.45,white);
 for(let j=-15;j<=15;j++)box(x+j*.087,3.08,-1.35,.04,.009,.31,dark);
 owner=null;
 pipe([[a,1.12,2.42],[a,1.12,-.62],[a,2.74,-.62],[a,2.74,-1.28]],supply,.098,i);
 pipe([[b,1.02,-1.29],[b,1.02,-.55],[b,.56,-.55],[b,.56,3.24]],back,.098,i);
 for(const [u,y,z] of [[a,1.12,2.42],[b,.56,3.24]]){
  cylinder(u,y,z,.177,.36,brass,'x',8);
  cylinder(u,y,z-.15,.14,.22,gold,'z',8);
  cylinder(u,y,z-.33,.13,.13,steel,'z');
 }
 for(const z of [-.38,1.85])cylinder(b,.56,z,.136,.14,steel,'z',6);
 cylinder(b,.56,1.08,.195,.5,brass,'z',8);
 cylinder(b,.76,1.08,.119,.24,gold);
 cylinder(b,.92,1.08,.16,.12,back);
 owner={zone:i,kind:0};
 for(const dz of [-.46,.46]){
  cylinder(a,1.12,.75+dz,.176,.23,brass,'z',6);
  cylinder(a,1.12,.75+dz*1.27,.14,.08,gold,'z');
 }
 cylinder(a,1.12,.75,.23,.69,brass,'z',12);
 cylinder(a,1.1,.75,.26,.48,brass,'y',8);
 cylinder(a,.85,.75,.225,.13,black);
 for(const sign of [-1,1]){
  cylinder(a+sign*.26,1.16,.82,.077,.22,gold,'x');
  cylinder(a+sign*.39,1.16,.82,.083,.08,sign===1?supply:back,'x');
 }
 owner={zone:i,kind:1};
 cylinder(a,1.41,.75,.195,.15,steel,'y',12);
 cylinder(a,1.56,.75,.135,.16,black);
 cylinder(a,1.84,.75,.244,.48,white);
 cylinder(a,1.72,.75,.251,.044,dark);
 cylinder(a,2.10,.75,.21,.08,steel);
 actuators.push(cylinder(a,2.16,.75,.15,.09,cap));
 owner=null;
 pinPoints.push(V(a-.34,1.38,1.45));
 const make=(cls,title,fn)=>{
  const el=document.createElement('button');el.className=cls;el.title=title;el.setAttribute('aria-label',title);el.onclick=fn;$('labels').append(el);return el;
 };
 const pin=make('pin','Vanne '+(i+1),()=>select(i,0));pin.textContent=i+1;pins.push(pin);
 const letter='ABC'[i],label=make('tag','Radiateur '+letter,()=>select(i,2));
 label.innerHTML='Zone '+letter+' <b></b>';tags.push({el:label,pos:V(x,3.89,-1.4)});
 const row=document.createElement('button');row.className='bar';row.innerHTML='<span>Zone '+letter+'</span><i></i><b></b>';row.onclick=()=>select(i,0);$('bars').append(row);
}
const ring=mesh(new T.TorusGeometry(.48,.023,8,48),lightMat(0xff982e),0,0,0);
ring.rotation.x=Math.PI/2;
let zone=0,kind=0,balanced=true,playing=true,values=[0,0,0],angle=.44,tilt=.54,zoom=1,dirty=true;
const products=[
 ['Vanne PICV','Oventrop','Cocon QTZ','528c39ab265ff9.jpg','cocon-qtz','97815d8743ea69.pdf','La vanne limite le débit de la branche et le module selon la demande.'],
 ['Actionneur','Oventrop','Aktor T','a7fe234f450c96.jpg','aktor-t-moteurs-electrothermiques','a42d3316943ffb.pdf','Sur commande du thermostat, le moteur déplace la tige de la vanne.'],
 ['Émetteur','Zone de chauffage','Radiateur',null,null,null,'L’eau transmet sa chaleur à la pièce avant de repartir par la conduite bleue.']
];
function select(i,k){
 zone=i;kind=k;
 const [type,brand,name,img,id,pdf,desc]=products[k];
 $('kind').textContent='Zone '+'ABC'[i]+'  /  '+type;
 $('brand').textContent=brand;$('title').textContent=name;$('desc').textContent=desc;
 $('photo').hidden=!img;if(img)$('photo').src='/assets/imported/'+img;
 $('pdf').hidden=!pdf;if(pdf)$('pdf').href='/assets/imported/'+pdf;
 $('product').href=id?'/produits/'+id+'/':'/catalogue/?categorie=regulation';
 $('product').textContent=id?'Voir le produit ↗':'Produits de régulation ↗';
 pins.forEach((el,j)=>{el.setAttribute('aria-pressed',j===i&&kind!==2);tags[j].el.setAttribute('aria-pressed',j===i&&kind===2)});
 ring.position.set(-3.9+4.23*i-(kind===2?0:1.35),[1.14,2.09,.22][k],kind===2?-1.4:.75);
 ring.scale.set(kind===2?3.2:1,1,1);
 dirty=true;
}
$('next').onclick=()=>select(zone,(kind+1)%3);
$('prev').onclick=()=>select(zone,(kind+2)%3);
function update(){
 const t=Number($('temp').value),load=Math.max(0,t-19)/7;
 const target=Math.round(load*350);
 const delta=balanced?0:Math.round(target*.45);
 values=[target+delta,target,target-delta];
 $('degrees').textContent=t.toLocaleString('fr')+' °C';
 $('on').setAttribute('aria-pressed',balanced);$('off').setAttribute('aria-pressed',!balanced);
 $('total').textContent=3*target+' l/h';$('gap').textContent=delta*2+' l/h';
 $('state').textContent=!target?'À l’arrêt':balanced?'Équilibrée':'Inégale';
 $('explain').textContent=!target?'La consigne est atteinte. La demande de chauffage est nulle.':balanced?'Les trois vannes limitent chaque branche au même débit cible.':'La première branche reçoit plus d’eau que la dernière. Le débit total reste identique.';
 values.forEach((v,i)=>{
  const row=$('bars').children[i];row.style.setProperty('--q',100*v/510+'%');
  row.querySelector('b').textContent=v;
  tags[i].el.querySelector('b').textContent=v+' l/h';
  actuators[i].position.y=2.16+.16*(balanced?load:1);
  panels[i].color.set(0xe1edf5).lerp(new T.Color(0xffac65),v/550);
 });
 flows.forEach(f=>f.dots.forEach(d=>d.visible=!!target));
 dirty=true;
}
$('temp').oninput=update;$('on').onclick=()=>{balanced=true;update()};$('off').onclick=()=>{balanced=false;update()};
$('play').onclick=()=>{
 playing=!playing;$('play').textContent=playing?'Ⅱ':'▶';
 $('play').title=playing?'Mettre en pause':'Animer le flux';$('play').setAttribute('aria-label',$('play').title)
};
function frame(){
 const w=host.clientWidth,h=host.clientHeight,ratio=w/h;
 const size=Math.max(16.9/ratio,11.3)/zoom;
 camera.left=-size*ratio/2;camera.right=-camera.left;camera.top=size/2;camera.bottom=-camera.top;
 const center=V(0,1.35,.35);
 camera.position.set(Math.sin(angle)*Math.cos(tilt)*30,Math.sin(tilt)*30,Math.cos(angle)*Math.cos(tilt)*30).add(center);
 camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 function place(el,pos){
  const p=pos.clone().project(camera);
  el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%';
  el.hidden=Math.abs(p.x)>.95||Math.abs(p.y)>.92;
 }
 tags.forEach(({el,pos},i)=>{place(el,pos);place(pins[i],pinPoints[i])});
 dirty=true;
}
new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);canvas.style.width='100%';canvas.style.height='100%';frame()}).observe(host);
function adjust(f){zoom=Math.min(2.3,Math.max(.75,zoom*f));frame()}
$('plus').onclick=()=>adjust(1.2);$('minus').onclick=()=>adjust(1/1.2);
$('home').onclick=()=>{angle=.44;tilt=.54;zoom=1;frame()};
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(host.classList.contains('big')){host.classList.remove('big');return}
 try{await host.requestFullscreen()}catch{host.classList.add('big')}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')host.classList.remove('big')});
const ray=new T.Raycaster();
let drag;
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,a:angle,t:tilt,moved:false}
};
canvas.onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)<4&&!drag.moved)return;
 drag.moved=true;angle=drag.a-dx*.008;tilt=Math.max(.21,Math.min(1.35,drag.t+dy*.007));frame()
};
canvas.onpointerup=e=>{
 if(drag&&!drag.moved){
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera);
  const hit=ray.intersectObjects(picks,false)[0]?.object.userData.pick;
  if(hit)select(hit.zone,hit.kind);
 }
 drag=null
};
canvas.onpointercancel=()=>drag=null;
let last=0;
function tick(now){
 requestAnimationFrame(tick);
 if(!dirty && now-last<30)return;
 const dt=Math.min(.08,(now-last)/1000);last=now;
 if(playing&&values[0]){
  for(const f of flows){
   const speed=(f.zone<0?values[1]:values[f.zone])/100;
   f.progress=(f.progress+speed*dt/f.length)%1;
   f.dots.forEach((d,i)=>d.position.copy(f.path.getPoint((f.progress+i/f.dots.length)%1)));
  }
  dirty=true;
 }
 if(dirty){renderer.render(scene,camera);dirty=false}
}
select(0,0);update();frame();$('load').hidden=true;requestAnimationFrame(tick);

