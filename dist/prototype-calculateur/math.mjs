import data from './fluids.mjs';
export const tubes=[[12,2],[14,2],[16,2],[17,2],[20,2],[26,3],[32,3]];
export function properties(key,t){
 if(!Object.hasOwn(data,key)||!Number.isFinite(t)||t<5||t>95)throw Error('Utilisez des températures comprises entre 5 et 95 °C.');
 const a=Math.floor(t)-5,b=Math.ceil(t)-5;
 return data[key][a].map((v,i)=>v+(data[key][b][i]-v)*(t-Math.floor(t)));
}
export function friction(re,relative){
 if(re<2000)return 64/re;
 const swamee=r=>.25/Math.log10(relative/3.7+5.74/r**.9)**2;
 if(re>=4000)return swamee(re);
 const f=(re-2000)/2000;
 return (1-f)*64/2000+f*swamee(4000);
}
export function calculate({mode,input,depart,retour,pressure,speed,fluid='Water0',length=30,rough=.007,zeta=0,tube='auto',outer=20,wall=2}){
 const delta=depart-retour;
 if(![input,depart,retour,pressure,speed,length,rough,zeta].every(Number.isFinite))throw Error('Complétez les champs avec des nombres.');
 if(input<=0||pressure<=0||speed<=0||length<=0||rough<0||zeta<0)throw Error('Valeurs positives requises. Seuls la rugosité et Σζ peuvent être nuls.');
 if(delta<.1-1e-9)throw Error('Le départ doit dépasser le retour d’au moins 0,1 K.');
 if(!['power','flow'].includes(mode))throw Error('Mode inconnu.');
 const mean=(depart+retour)/2;
 const [rho,cp,mu]=properties(fluid,mean);
 const dh=properties(fluid,depart)[3]-properties(fluid,retour)[3];
 const flow=mode==='power'?input*3600/(rho*dh):input/1000;
 const power=mode==='power'?input:flow*rho*dh/3600;
 const kv=flow*Math.sqrt((rho/1000)/(pressure/100));
 const bore=1000*Math.sqrt(4*flow/(3600*Math.PI*speed));
 if([flow,power,kv,bore].some(n=>!Number.isFinite(n)||n>1e7||n<1e-6))throw Error('Valeurs hors de la plage du prototype.');
 const warnings=[];
 let pipe=null;
 const size=tube==='manual'?[outer,wall]:tube==='auto'?tubes.find(([d,e])=>d-2*e>=bore):tubes[Number(tube)];
 if(!size)warnings.push('Aucun tube du jeu proposé ne respecte la vitesse cible. Saisissez une dimension manuelle.');
 else{
  const [od,e]=size,id=od-2*e;
  if(![od,e,id].every(Number.isFinite)||id<=0||e<=0||id>3000||id<1||rough/id>.05)throw Error('Vérifiez le diamètre extérieur, l’épaisseur et la rugosité du tube.');
  const v=4*flow/3600/(Math.PI*(id/1000)**2),re=rho*v*id/mu;
  const f=friction(re,rough/id),dynamic=rho*v*v/2;
  const linear=f*1000/id*dynamic,loss=(linear*length+zeta*dynamic)/1000;
  if(!Number.isFinite(loss)||loss>1e8)throw Error('Pertes hors de la plage du prototype.');
  pipe={od,e,id,v,re,f,linear,loss};
  if(v>speed+1e-9)warnings.push('La vitesse dans ce tube dépasse la cible.');
  if(re>=2000&&re<4000)warnings.push('Régime transitoire. Pertes estimées par interpolation.');
 }
 if(fluid!=='Water0')warnings.push('Glycol : vérifier les corrections de viscosité du fabricant. Présélection PICV suspendue.');
 return {mode,fluid,flow,power,pressure,speed,depart,retour,delta,kv,bore,rho,cp,mu,mean,length,rough,zeta,pipe,warnings};
}
export function screen(products,m){
 if(m.fluid!=='Water0')return [];
 const q=m.flow*1000;
 return products.map(({ranges,...p})=>{
  const eligible=ranges.filter(v=>q>=v.lo-1e-8&&q<=v.hi+1e-8).sort((a,b)=>a.hi-b.hi);
  const pass=v=>v.min<=m.pressure&&m.pressure<=v.max;
  const best=eligible.find(pass)||eligible.sort((a,b)=>Math.max(a.min-m.pressure,m.pressure-a.max)-Math.max(b.min-m.pressure,m.pressure-b.max))[0];
  return best?{...p,...best,ok:pass(best)}:null;
 }).filter(Boolean);
}
export function shortlist(products,m){return screen(products,m).filter(v=>v.ok)}

