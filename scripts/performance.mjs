import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const images=JSON.parse(fs.readFileSync('scripts/responsive-images.json','utf8'));
const usable=new Map();
function versions(src){
 if(usable.has(src))return usable.get(src);
 const options=images[src];
 if(!options)return {};
 const digest=createHash('sha256').update(fs.readFileSync('dist'+decodeURIComponent(src))).digest('hex').slice(0,14);
 const good=Object.fromEntries(Object.entries(options).filter(([,url])=>url.includes('/'+digest+'-')&&fs.existsSync('dist'+url)));
 usable.set(src,good);
 return good;
}
export function compressIndexes(){
 for(const name of ['catalogue-lite','catalogue-docs']){
  const file='dist/assets/'+name+'.json';
  fs.writeFileSync(file+'.bin',gzipSync(fs.readFileSync(file),{level:9}));
 }
}
export function optimizePage(html,url,version){
 const product=url.startsWith('/produits/');
 const head='<link rel="modulepreload" href="/assets/catalogue-search.js">'+(url==='/catalogue/'?'<link rel="preload" href="/assets/catalogue-lite.json.bin?v='+version+'" as="fetch" crossorigin>':'');
 return html.replace('</head>',head+'</head>').replace(/<img\b[^>]*>/g,tag=>{
  const src=tag.match(/\ssrc="(\/assets\/[^"]+)"/)?.[1];
  if(!src)return tag;
  const high=tag.includes('fetchpriority="high"');
  const v=versions(src);
  let attrs='';
  if(!high&&!tag.includes('loading='))attrs+=' loading="lazy"';
  if(!tag.includes('decoding='))attrs+=' decoding="async"';
  if(!tag.includes('srcset=')&&!(high&&product)){
   if(v[440])attrs+=' srcset="'+v[440]+'"';
   else if(!high&&v[480]&&(/width="(?:120|320|128)"/.test(tag)||url==='/catalogue/'||url==='/documentation/'||tag.includes('alt=""')&&url==='/realisations/')){
    attrs+=' srcset="'+v[480]+'"';
   }else if(v[900]){
    attrs+=' srcset="'+v[900]+' 900w, '+src+' 1600w" sizes="'+(high||tag.includes(' hidden')?'100vw':'(max-width: 760px) 100vw, 48vw')+'"';
   }
  }
  const image=tag.slice(0,-1)+attrs+'>';
  // Hidden carousel slides can still be fetched by browser preload scanners.
  if(url==='/'&&tag.includes(' hidden'))return image.replace(' src=', ' data-slide-src=').replace(' srcset=', ' data-slide-srcset=');
  return image;
 });
}
