import {calculate,shortlist,friction,properties} from './math.mjs';
import {pdfBytes} from './report.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(readFileSync(new URL('valves.json',import.meta.url)));
const ids=new Set(JSON.parse(readFileSync(new URL('../assets/catalogue.json',import.meta.url))).map(p=>p.id));
for(const p of data)for(const r of p.ranges)assert.ok(ids.has(p.id+'::'+r.ref),r.ref);
const base={mode:'power',input:12,depart:70,retour:50,pressure:15,speed:.8};
const calc=options=>calculate({...base,...options});
const close=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,x+' vs '+y);
const m=calc({});
close(m.flow,.52493,.00001);close(m.bore,15.234,.001);
close(m.pipe.v,.72522,.00001);close(m.pipe.linear,415.61,.1);
close(m.pipe.loss*2,calc({length:60}).pipe.loss);
close(calc({zeta:2}).pipe.loss-m.pipe.loss,m.rho*m.pipe.v**2/1000);
close(friction(1000,0),.064);
for(const fluid of ['Water0','MPG30','MEG40']){
 const a=calc({fluid,depart:66.6,retour:40.3});
 close(calc({mode:'flow',fluid,input:a.flow*1000,depart:66.6,retour:40.3}).power,12);
}
assert.ok(properties('MPG30',30)[2]>properties('Water0',30)[2]);
const choose=(q,pressure,fluid='Water0')=>shortlist(data,calc({mode:'flow',input:q,pressure,fluid}));
assert.equal(choose(517,15).length,0);
assert.equal(choose(517,20).length,1);
assert.ok(choose(517,25).some(v=>v.ref.startsWith('91L')));
assert.ok(choose(950,35).some(v=>v.hi===1000&&v.id==='pettinaroli-91'));
assert.equal(choose(517,601).length,0);
assert.equal(choose(517,40,'MPG30').length,0);
assert.equal(choose(15000,50).length,0);
assert.equal(calc({speed:.01}).pipe,null);
for(const v of [{retour:70},{speed:0},{pressure:-1},{tube:'manual',wall:10},{input:NaN},{fluid:'invalid'},{depart:99}])assert.throws(()=>calc(v));
if(process.argv[2]){
 const case2=calc({pressure:40});
 writeFileSync(process.argv[2],pdfBytes(case2,shortlist(data,case2)));
}
console.log('Fluid, conversion, friction, tube, catalogue and pressure tests passed');
