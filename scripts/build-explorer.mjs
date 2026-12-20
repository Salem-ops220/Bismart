import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {hydraulicCircuits} from '../trade-pages.mjs';
import data from '../data.json' with {type:'json'};
const out='dist/prototype-schema/';
mkdirSync(out,{recursive:true});
const circuits=hydraulicCircuits(data.products);
writeFileSync(out+'index.html',readFileSync('scripts/explorer.html','utf8').replace('<!--CIRCUITS-->',JSON.stringify(circuits).replaceAll('<','\\u003c')));

