import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

test('the circuit block and the links to it are gone',()=>{
 for(const path of ['','solutions/','solutions/regulation/','solutions/chaufferie/','solutions/surface/']){
  const page=readFileSync('dist/'+path+'index.html','utf8');
  for(const gone of ['circuit-band','schema-systeme','<bismart-explorer','hydraulic-explorer','href="/schemas-interactifs/"'])assert.ok(!page.includes(gone),path+' '+gone);
 }
 assert.ok(!existsSync('dist/prototype-schema'));
});
