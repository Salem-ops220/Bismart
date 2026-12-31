import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {needsDocuments} from '../dist/assets/catalogue-search.js';

test('compressed catalogue and PDF indexes match their JSON fallbacks',()=>{
 for(const name of ['catalogue-lite','catalogue-docs']){
  const file='dist/assets/'+name+'.json';
  const compressed=fs.readFileSync(file+'.bin'), plain=fs.readFileSync(file);
  assert.deepEqual(gunzipSync(compressed),plain);
  assert.ok(compressed.length<plain.length/3);
 }
});
test('technical filters skip PDF text and full-text search keeps it',()=>{
 for(const query of ['','DN25','DN 25 PN 16','Cocon PN 16','chauffage au sol'])assert.equal(needsDocuments({query}),false);
 assert.equal(needsDocuments({query:'POLYWARM'}),true);
});
test('homepage media loads on demand and deployed media files exist',()=>{
 const home=fs.readFileSync('dist/index.html','utf8');
 assert.equal((home.match(/data-slide-src="/g)||[]).length,2);
 assert.match(home,/fetchpriority="high"/);
 assert.match(home,/preload="none" data-src="\/assets\/bismart-film.mp4"/);
 const omitted=fs.existsSync('.vercelignore')?fs.readFileSync('.vercelignore','utf8').split(/\r?\n/):[];
 for(const [,src] of home.matchAll(/(?:src|data-src)="(\/assets\/[^"]+\.mp4)"/g)){
  assert.ok(fs.existsSync('dist'+src));
  assert.ok(!omitted.includes('dist'+src));
 }
});
test('all responsive sources exist and priority images stay eager',()=>{
 for(const {url} of JSON.parse(fs.readFileSync('routes.json'))){
  const html=fs.readFileSync('dist'+url+'index.html','utf8');
  for(const [tag] of html.matchAll(/<img\b[^>]*>/g)){
   if(tag.includes('fetchpriority="high"'))assert.ok(!tag.includes('loading="lazy"'));
   for(const [,file] of tag.matchAll(/(\/assets\/fast\/[a-f0-9-]+\.webp)/g))assert.ok(fs.existsSync('dist'+file),file);
  }
 }
});
test('pages load at most two minified CSS bundles and local raster images have explicit dimensions',()=>{
 for(const {url} of JSON.parse(fs.readFileSync('routes.json'))){
  const html=fs.readFileSync('dist'+url+'index.html','utf8');
  const sheets=[...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"?]+)/g)].map(m=>m[1]);
  assert.ok(sheets.length>0&&sheets.length<=2,`${url}: expected <=2 stylesheets, got ${sheets.length}`);
  for(const sheet of sheets)assert.ok(sheet.endsWith('.min.css')&&fs.existsSync('dist'+sheet),`${url}: ${sheet}`);
  for(const [tag] of html.matchAll(/<img\b[^>]*>/g)){
   const src=tag.match(/\s(?:src|data-slide-src)="(\/assets\/[^"]+\.(?:webp|png|jpe?g))"/i)?.[1];
   if(!src)continue;
   assert.ok(tag.includes('width=')&&tag.includes('height='),`${url}: missing width/height on ${src}`);
  }
 }
});
