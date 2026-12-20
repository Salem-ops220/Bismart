// Refresh from the Bismart catalogue. Manufacturer tables are tied to these exact PDFs.
import {writeFileSync} from 'node:fs';
import data from '../../data.json' with {type:'json'};
const products=[];
// Cocon QTZ FR-03108-11436-DB-V2148 pp. 2,6,10–11. Upper envelopes
// rounded up across each curve. Only references printed on p.6 are admitted.
const groups=[
 [30,210,40,400,10,'1146063 1145563 1146004 1145504 1146064 1145564 1148504 1147504'],
 [90,450,40,400,10,'1146163 1145663'],
 [150,700,19,600,10,'1143263 1143663'],
 [150,1050,40,400,10,'1146204 1145704 1146264 1145764 1148704 1147704'],
 [200,1300,40,600,10,'1143304 1143704 1143364 1143764 1149404 1147404'],
 [150,1050,40,400,11,'1146006 1145506 1146066 1145566 1148506 1147506'],
 [250,1800,34,600,11,'1143206 1143606 1143266 1143666 1149306 1147306'],
 [400,2500,38,600,11,'1143208 1143608 1143268 1143668 1149308 1147308'],
 [600,4800,34,600,11,'1143210 1143610 1143270 1143670 1149310 1147310']
];
// Pettinaroli STF0314 p.1,9–10, STF0363 p.1,14–18, STF0313 p.1,6–7.
// Conservative lower cutoffs for 91/93 and 92. Startup at full preset.
const limits={
 91:{150:20,600:25,780:35,1000:30,1500:35},
 92:{150:25,450:35,850:30,1000:30,1850:35,2500:30,3300:30,5200:35,9000:40,14000:40},
 93:{2200:25,2700:30,3000:35}
};
for(const p of data.products.filter(p=>p.equipment==='picv')){
 const ranges=[],series=p.id.split('-')[1],pdf=p.documents[0].file;
 const known=['97815d8743ea69.pdf','STF0314_91_rev.05_05-08-2025.pdf','STF0363_92_rev.10_13-04-2026.pdf','STF0313_93_rev.06_06-08-2025.pdf'];
 if(!known.includes(pdf.split('/').pop()))throw Error('Review updated PDF '+pdf);
 for(const v of p.variants){
  const ref=v.reference;
  if(v.status==='needs-review'||ref.includes('NPT'))continue;
  if(p.id==='cocon-qtz'){
   const row=groups.find(g=>g[5].split(' ').includes(ref));
   if(!row)continue;
   const [lo,hi,min,max,page]=row;
   ranges.push({ref,lo,hi,min,max,page,pn:max===400?16:25});
  }else{
   const raw=v.attributes['Débit max.']?.[0]?.match(/^([0-9. ]+)\s*l\/h/i);
   if(!raw)continue;
   const hi=Number(raw[1].replace(/[. ]/g,'')),min=limits[series]?.[hi];
   if(!min)continue;
   ranges.push({ref,lo:Math.ceil(hi*.5),hi,min,max:600,pn:25,page:1});
  }
 }
 products.push({id:p.id,name:p.name,brand:p.brand,img:p.imageFile,pdf,ranges});
}
writeFileSync(new URL('valves.json',import.meta.url),JSON.stringify(products));
