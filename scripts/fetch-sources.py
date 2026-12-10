"""Cache the public WordPress inventory and product sources; never execute remote content."""
import json,hashlib,concurrent.futures,urllib.request,urllib.parse
from pathlib import Path
from datetime import datetime,timezone
from lxml import html
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'sources';OUT.mkdir(exist_ok=True)
def get(url):
 req=urllib.request.Request(url,headers={'User-Agent':'Bismart-Catalogue-Audit/1.0'})
 with urllib.request.urlopen(req,timeout=40) as r:return r.read(),r.geturl(),r.status
api='https://www.bismart.tn/wp-json/wp/v2/pages?per_page=100&_fields=id,slug,link,title'
raw,_,_=get(api); (OUT/'wp-pages.json').write_bytes(raw);pages=json.loads(raw)
exclude={'tv','regulation-et-equilibrage','local-chaufferie','surface-chauffante','references','contact','headers','home-3','coming-soon','elements','right-sidebar-page','left-sidebar-page'}
def fetch(p):
 dest=OUT/(p['slug']+'.html')
 try:
  if dest.exists():raw=dest.read_bytes();url=p['link'];status=200
  else:raw,url,status=get(p['link']);dest.write_bytes(raw)
  tree=html.fromstring(raw); roots=tree.xpath('//*[@data-elementor-type="wp-page"]');main=roots[0] if roots else tree
  widgets=main.xpath('.//div[contains(concat(" ",normalize-space(@class)," ")," elementor-widget-text-editor ")]')
  texts=[' '.join(x.text_content().split()) for x in widgets]
  variants=[]
  for i,(node,text) in enumerate(zip(widgets,texts)):
   import re
   refs=re.findall(r'(?:R[eé]f\.?|R[eé]f[eé]rence)\s*[:.]?\s*([A-Z0-9][A-Z0-9 ./-]{3,30})',text,re.I)
   for ref in refs:
    ref=ref.strip();
    if not ref.isdigit():continue
    desc=texts[i-1] if i else ''
    variants.append({'reference':ref,'description':desc,'sourceUrl':p['link'],'sourceSelector':node.get('data-id')})
  images=[{'url':urllib.parse.urljoin(url,x.get('src','')),'alt':x.get('alt','')} for x in main.xpath('.//img[@src]')]
  pdfs=sorted(set(urllib.parse.urljoin(url,x) for x in main.xpath('.//a/@href') if '.pdf' in x.lower()))
  return {**p,'status':status,'finalUrl':url,'snapshot':'sources/'+dest.name,'sha256':hashlib.sha256(raw).hexdigest(),'texts':texts,'text':' '.join(main.text_content().split()),'variants':variants,'images':images,'pdfs':pdfs}
 except Exception as e:return {**p,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:result=list(pool.map(fetch,[p for p in pages if p['slug'] not in exclude]))
(OUT/'inventory.json').write_text(json.dumps({'fetchedAt':datetime.now(timezone.utc).isoformat(),'api':api,'pagesTotal':len(pages),'excludedPages':sorted(exclude),'pages':result},ensure_ascii=False,indent=2))
print('Inventoried',len(result),'product/category pages; errors:',[(p['slug'],p['error']) for p in result if 'error' in p],flush=True)
print('Variants:',sum(len(p.get('variants',[])) for p in result),'PDF links:',sum(len(p.get('pdfs',[])) for p in result),flush=True)
