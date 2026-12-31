import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const images=JSON.parse(fs.readFileSync('scripts/responsive-images.json','utf8'));
const usable=new Map();
const dimCache=new Map();

function versions(src){
 if(usable.has(src))return usable.get(src);
 const options=images[src];
 if(!options)return {};
 const digest=createHash('sha256').update(fs.readFileSync('dist'+decodeURIComponent(src))).digest('hex').slice(0,14);
 const good=Object.fromEntries(Object.entries(options).filter(([,url])=>url.includes('/'+digest+'-')&&fs.existsSync('dist'+url)));
 usable.set(src,good);
 return good;
}

export function imageDimensions(filePath){
 if(dimCache.has(filePath))return dimCache.get(filePath);
 let dims=null;
 try{
  if(fs.existsSync(filePath)){
   const buf=fs.readFileSync(filePath);
   if(buf.length>=24&&buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4e&&buf[3]===0x47){
    dims=[buf.readUInt32BE(16),buf.readUInt32BE(20)];
   }else if(buf.length>=30&&buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP'){
    const chunk=buf.toString('ascii',12,16);
    if(chunk==='VP8X'){
     dims=[1+(buf[24]|(buf[25]<<8)|(buf[26]<<16)),1+(buf[27]|(buf[28]<<8)|(buf[29]<<16))];
    }else if(chunk==='VP8 '&&buf[23]===0x9d&&buf[24]===0x01&&buf[25]===0x2a){
     dims=[buf.readUInt16LE(26)&0x3fff,buf.readUInt16LE(28)&0x3fff];
    }else if(chunk==='VP8L'&&buf[20]===0x2f){
     const bits=buf.readUInt32LE(21);
     dims=[(bits&0x3fff)+1,((bits>>14)&0x3fff)+1];
    }
   }else if(buf.length>=4&&buf[0]===0xff&&buf[1]===0xd8){
    let offset=2;
    while(offset+4<buf.length){
     if(buf[offset]!==0xff){offset++;continue;}
     while(offset<buf.length&&buf[offset]===0xff)offset++;
     if(offset>=buf.length)break;
     const marker=buf[offset++];
     if(marker===0xd9||marker===0xda)break;
     if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
     if(offset+2>buf.length)break;
     const segLen=buf.readUInt16BE(offset);
     if(segLen<2||offset+segLen>buf.length)break;
     if((marker>=0xc0&&marker<=0xc3)||(marker>=0xc5&&marker<=0xc7)||(marker>=0xc9&&marker<=0xcb)||(marker>=0xcd&&marker<=0xcf)){
      if(offset+7<=buf.length)dims=[buf.readUInt16BE(offset+5),buf.readUInt16BE(offset+3)];
      break;
     }
     offset+=segLen;
    }
   }
  }
 }catch{}
 if(dims&&(!Number.isFinite(dims[0])||!Number.isFinite(dims[1])||dims[0]<=0||dims[1]<=0))dims=null;
 dimCache.set(filePath,dims);
 return dims;
}

export function minifyCss(source){
 let out='';
 let i=0;
 const len=source.length;
 while(i<len){
  const ch=source[i];
  if(ch==='"'||ch==="'"){
   const quote=ch;
   let j=i+1;
   while(j<len){
    if(source[j]==='\\'){j+=2;continue;}
    if(source[j]===quote){j++;break;}
    j++;
   }
   out+=source.slice(i,j);
   i=j;
   continue;
  }
  if(ch==='/'&&source[i+1]==='*'){
   const end=source.indexOf('*/',i+2);
   i=end===-1?len:end+2;
   continue;
  }
  if(/\s/.test(ch)){
   while(i<len&&/\s/.test(source[i]))i++;
   out+=' ';
   continue;
  }
  out+=ch;
  i++;
 }
 const strings=[];
 const safe=out.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,m=>{
  strings.push(m);
  return `\u0000${strings.length-1}\u0000`;
 });
 const compact=safe
  .replace(/\s*([{};,>~])\s*/g,'$1')
  .replace(/:\s+/g,':')
  .replace(/;}/g,'}')
  .trim();
 return compact.replace(/\u0000(\d+)\u0000/g,(_,idx)=>strings[Number(idx)]);
}

export const CSS_BUNDLES={
 'base.min.css':['styles.css','trade.css','assistant.css'],
 'base-assistant.min.css':['styles.css','trade.css','assistant-page.css'],
 'layer-core.min.css':['refresh.css','identity.css'],
 'layer-home.min.css':['refresh.css','discovery.css','identity.css','home.css'],
 'layer-catalogue.min.css':['catalogue.css','refresh.css','discovery.css','identity.css'],
 'layer-product.min.css':['product-detail.css','refresh.css','discovery.css','identity.css']
};

export function buildCssBundles(outDir='dist'){
 const assetsDir=path.join(outDir,'assets');
 for(const [bundleName,sources] of Object.entries(CSS_BUNDLES)){
  const combined=sources.map(file=>fs.readFileSync(path.join(assetsDir,file),'utf8')).join('\n');
  fs.writeFileSync(path.join(assetsDir,bundleName),minifyCss(combined));
 }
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
  const dims=imageDimensions('dist'+decodeURIComponent(src));
  if(!tag.includes('width=')||!tag.includes('height=')){
   if(dims){
    if(!tag.includes('width='))attrs+=' width="'+dims[0]+'"';
    if(!tag.includes('height='))attrs+=' height="'+dims[1]+'"';
   }
  }
  if(!tag.includes('srcset=')&&!(high&&product)){
   if(v[440])attrs+=' srcset="'+v[440]+'"';
   else if(!high&&v[480]&&(/width="(?:120|320|128)"/.test(tag)||url==='/catalogue/'||url==='/documentation/'||tag.includes('alt=""')&&url==='/realisations/')){
    attrs+=' srcset="'+v[480]+'"';
   }else if(v[900]||v[480]){
    const sources=[];
    if(v[480])sources.push(v[480]+' 480w');
    if(v[900])sources.push(v[900]+' 900w');
    sources.push(src+' '+(dims?.[0]||1600)+'w');
    attrs+=' srcset="'+sources.join(', ')+'" sizes="'+(high||tag.includes(' hidden')?'100vw':'(max-width: 760px) 100vw, 48vw')+'"';
   }
  }
  const updated=tag.replace(/>$/,attrs+'>');
  // Hidden carousel slides can still be fetched by browser preload scanners.
  if(url==='/'&&tag.includes(' hidden'))return updated.replace(' src=',' data-slide-src=').replace(' srcset=',' data-slide-srcset=');
  return updated;
 });
}
