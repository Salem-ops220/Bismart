// Single-page A4 report. WinAnsi text is converted to one byte per character
// before offsets are calculated. No project data leaves the browser.
export function pdfBytes(m,matches){
 const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:n<.01?7:4}).replace(/[\u202f\xa0]/g,' ');
 const ink='0.055 0.104 0.15',orange='1 .50 .15',muted='.31 .39 .45',white='1 1 1';
 let content='';
 function text(x,y,value,size=11,bold=false,color=ink){
  const str=String(value).replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/[^\x20-\xff]/g,' ').replace(/[()\\]/g,'\\$&');
  content+=color+' rg BT /'+(bold?'B':'R')+' '+size+' Tf '+x+' '+y+' Td ('+str+') Tj ET\n';
 }
 function box(x,y,w,h,c){content+=c+' rg '+x+' '+y+' '+w+' '+h+' re f\n'}
 text(40,783,'bismart',25,true);text(490,788,new Date().toLocaleDateString('fr-FR'),11,true);
 box(40,766,515,2,orange);text(40,728,'Calcul hydraulique',24,true);
 text(40,706,m.mode==='power'?'Débit nécessaire à puissance imposée':'Puissance échangée à débit imposé',12,false,muted);
 box(40,596,515,86,ink);
 [['DÉBIT',fmt(m.flow*1000)+' l/h'],['PUISSANCE',fmt(m.power)+' kW'],['ÉCART',fmt(m.delta)+' K']].forEach(([k,v],i)=>{
  text(56+174*i,650,k,10,true,orange);text(56+174*i,619,v,v.length>14?12:17,true,white)
 });
 text(40,558,'Paramètres et résultats',16,true);
 [['Départ / retour',fmt(m.depart)+' °C / '+fmt(m.retour)+' °C'],['Pression différentielle de la vanne',fmt(m.pressure)+' kPa'],['Vitesse cible',fmt(m.speed)+' m/s'],['Kv requis pour une vanne classique',fmt(m.kv)+' m³/h'],['Diamètre intérieur théorique',fmt(m.bore)+' mm']].forEach(([k,v],i)=>{
  const y=525-i*31;box(40,y-10,515,1,'.85 .89 .91');text(40,y,k);text(375,y,v,11,true)
 });
 text(40,362,'Conduite et pertes de charge',15,true);
 const p=m.pipe;
 const liquid=m.fluid==='Water0'?'Eau':(m.fluid.startsWith('MPG')?'Propylène glycol ':'Éthylène glycol ')+m.fluid.slice(3)+' % massique';
 text(40,340,liquid+' à '+fmt(m.mean)+' °C   /   '+fmt(m.rho)+' kg/m³   /   Cp '+fmt(m.cp)+' J/(kg K)   /   '+fmt(m.mu)+' mPa.s',10);
 if(p){
  text(40,320,'Tube '+fmt(p.od)+' × '+fmt(p.e)+' mm   /   Ø int. '+fmt(p.id)+' mm   /   '+fmt(p.v)+' m/s   /   Re '+fmt(Math.round(p.re)),10);
  text(40,301,'Longueur '+fmt(m.length)+' m   /   Rugosité '+fmt(m.rough)+' mm   /   Somme des coefficients '+fmt(m.zeta),10);
  text(40,282,'Darcy-Weisbach   /   '+fmt(p.linear)+' Pa/m   /   Tronçon hors vanne '+fmt(p.loss)+' kPa',10,true);
 }else text(40,318,'Aucun tube automatique ne respecte la vitesse cible.');
 text(40,264,[p?.v>m.speed?'Dépassement de vitesse.':'',p?.re>=2000&&p.re<4000?'Régime transitoire.':'',m.fluid!=='Water0'?'Glycol : vérifier la viscosité et les corrections fabricant.':''].join(' '),10,true);
 text(40,232,'Présélection PICV par débit et pression différentielle',14,true);
 if(!matches.length)text(40,207,m.fluid==='Water0'?'Aucune référence retenue aux conditions indiquées.':'Mélange glycolé : sélection à confirmer par le fabricant.');
 matches.forEach((v,i)=>{
  const y=209-i*19;
  text(40,y,v.brand+' '+v.name,10,true);text(194,y,v.ref,10);text(309,y,fmt(v.lo)+' - '+fmt(v.hi)+' l/h',10);text(454,y,v.min+' - '+v.max+' kPa',10);
 });
 box(40,77,515,57,'.94 .96 .97');
 text(50,112,'CoolProp 8.1.0 à 2 bar absolus. Débit à température moyenne. Kv classique en régime turbulent.',10);
 text(50,93,'Seuils PICV prudents. Vérifier le réglage, la pression de service et les raccordements.',10);
 text(40,55,'Simulation indicative à valider par le bureau d’études avant exécution.',11,true);
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',...['Helvetica','Helvetica-Bold'].map(name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' /Encoding /WinAnsiEncoding >>'),'<< /Length '+content.length+' >>\nstream\n'+content+'endstream'];
 let file='%PDF-1.4\n',offsets='';
 objects.forEach((s,i)=>{offsets+=String(file.length).padStart(10,'0')+' 00000 n \n';file+=(i+1)+' 0 obj\n'+s+'\nendobj\n'});
 const start=file.length;
 file+='xref\n0 7\n0000000000 65535 f \n'+offsets+'trailer\n<< /Root 1 0 R /Size 7 >>\nstartxref\n'+start+'\n%%EOF';
 return Uint8Array.from(file,c=>c.charCodeAt(0));
}
export function report(m,matches){
 const url=URL.createObjectURL(new Blob([pdfBytes(m,matches)],{type:'application/pdf'}));
 const a=document.createElement('a');a.href=url;a.download='Bismart-calcul-hydraulique.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
