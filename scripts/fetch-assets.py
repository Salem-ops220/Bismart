import json,urllib.request,urllib.parse,hashlib,concurrent.futures
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];inv=json.loads((ROOT/'sources/inventory.json').read_text()); tasks={}
for p in inv['pages']:
 if p['slug'] in ['additif-pour-le-ciment-contenu-du-bidon-10-kg']:continue
 for image in p.get('images',[]):
  url=image['url'].replace('http:','https:');tasks[url]='image'
 for url in p.get('pdfs',[]):tasks[url]='pdf'
def fetch(item):
 url,kind=item;parsed=urllib.parse.urlsplit(url);ext=Path(urllib.parse.unquote(parsed.path)).suffix.lower();name=hashlib.sha256(url.encode()).hexdigest()[:14]+ext
 dest=ROOT/'dist/assets/imported'/name;dest.parent.mkdir(exist_ok=True)
 try:
  if not dest.exists():
   safe=urllib.parse.urlunsplit((parsed.scheme,parsed.netloc,urllib.parse.quote(urllib.parse.unquote(parsed.path)),parsed.query,''))
   with urllib.request.urlopen(safe,timeout=45) as r:raw=r.read();ctype=r.headers.get('Content-Type','')
   if kind=='pdf' and not raw.startswith(b'%PDF'):raise ValueError('Not a PDF')
   dest.write_bytes(raw)
  raw=dest.read_bytes()
  return {'url':url,'kind':kind,'file':'/'+str(dest.relative_to(ROOT/'dist')),'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw)}
 except Exception as e:return {'url':url,'kind':kind,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:result=list(pool.map(fetch,tasks.items()))
(ROOT/'sources/assets.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('Downloaded',len(result),'assets; failures:',[p for p in result if 'error' in p],flush=True)
