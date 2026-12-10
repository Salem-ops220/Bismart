"""Reconcile cached Bismart pages and manufacturer PDFs without guessing field values."""
from pathlib import Path
import json,re,hashlib,unicodedata,collections,html as htmlmod
from lxml import html
from pettinaroli import MODELS, from_snapshots
from pettinaroli_tb_bf import MODELS as TB_BF_MODELS, import_tb_bf
from pettinaroli_static import MODELS as STATIC_MODELS, from_static_snapshots
ROOT=Path(__file__).resolve().parents[1]
def read(name):return json.loads((ROOT/name).read_text())
def write(name,value):(ROOT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def norm(s):return ''.join(c for c in unicodedata.normalize('NFD',s).lower() if not unicodedata.combining(c))
def slug(url):return url.rstrip('/').split('/')[-1]
data=read('data.json');inventory=read('sources/inventory.json');assets=read('sources/assets.json');docs=read('sources/documents.json');pages={p['slug']:p for p in inventory['pages']};supplements=read('sources/manufacturer-supplements.json') if (ROOT/'sources/manufacturer-supplements.json').exists() else [];assetmap={p['url']:p for p in assets+supplements if 'error' not in p};docmap={p['file']:p for p in docs};issues=[];duplicates=[];rawtotal=0
data['products'] = [p for p in data['products'] if p['id'] not in {'pettinaroli-' + model for model in (*MODELS, *STATIC_MODELS, *TB_BF_MODELS)}]
for p in pages.values():
 path=ROOT/p['snapshot'];tree=html.parse(str(path));roots=tree.xpath('//*[@data-elementor-type="wp-page"]');root=roots[0] if roots else None
 p['headings']=[' '.join(e.text_content().split()) for e in root.xpath('.//h1|.//h2|.//h3')] if root is not None else []
 if root is None:p['contentMissing']=True
 # The Copert legacy page puts its reference in a heading rather than a text widget.
 if p['slug']=='tube-plastique':p['variants']=[{'reference':'1402152','description':p['headings'][0] if p['headings'] else 'Tube plastique «Copert» PE-RT, 240 m, 16 x 2 mm','sourceUrl':p['link'],'sourceSelector':'wp-page'}]
write('sources/inventory.json',inventory)
if not any(p['id']=='regtronic-rm' for p in data['products']):
 data['products'].append({'id':'regtronic-rm','name':'Régulateur Regtronic RM','category':'chaufferie','equipment':'control','brand':'Oventrop','sourceUrl':'https://www.bismart.tn/local-chaufferie/','description':'Régulateur cité dans la gamme Bismart. La page source renvoie vers Regtronic RH : référence et documentation du modèle RM à confirmer avec notre équipe.','summary':'Régulateur cité par Bismart. Modèle et référence à confirmer.','specs':[],'variants':[],'imageFile':'product-unavailable.svg','datasheet':None})
for p in data['products']:
 page=pages.get(slug(p['sourceUrl']));p['issues']=[];p['documents']=[];p['gallery']=[];p['series']=p['name'];p['provenance']={'page':p['sourceUrl'],'snapshot':page.get('snapshot') if page else None,'checkedAt':inventory['fetchedAt']}
 if page:p['sourceUrl']=page['link'];p['provenance']['page']=page['link']
 # Re-import exact source descriptions and references, preserving source row locations.
 if page and page.get('variants'):
  rawtotal+=len(page['variants']);seen={};out=[]
  for row in page['variants']:
   key=(row['reference'],row['description']);source={'type':'website','url':page['link'],'file':page['snapshot'],'selector':row['sourceSelector']}
   if key in seen:duplicates.append({'product':p['id'],'reference':row['reference'],'type':'identical-row','source':source});seen[key]['sources'].append(source);continue
   desc=row['description']
   if norm(desc).strip(' «»"') in ['oventrop','cordivari','cosmosolar']:
    desc=' '.join(page['headings'][1:] or [p['name']])
   v={'reference':row['reference'],'description':desc,'sources':[source],'status':'source-listed','pdfEvidence':[]};out.append(v);seen[key]=v
  p['variants']=out
 else:
  for v in p['variants']:
   if v.get('origin')!='manufacturer-table':v.update(sources=[{'type':'website','url':p['sourceUrl']}],status='source-listed')
   v['pdfEvidence']=[]
 # Reconcile images by hash; do not use the known AV9/Hydrocontrol mismatch.
 if page and not page.get('contentMissing'):
  imgs=[]
  for im in page['images']:
   a=assetmap.get(im['url'].replace('http:','https:'))
   if a and a['kind']=='image':imgs.append({**a,'alt':im['alt'],'source':page['link'],'status':'source-linked'})
  if p['id'] in ['regusol-ph','ballon-double-echangeur']:
   # Solar cards explicitly associate names and images in the source DOM.
   tree=html.parse(str(ROOT/page['snapshot']));roots=tree.xpath('//*[@data-elementor-type="wp-page"]');root=roots[0]
   phrase='Regusol-PH' if p['id']=='regusol-ph' else 'Double échangeur';candidates=[]
   for node in root.xpath('.//*[self::h2 or self::h3 or self::h4]'):
    if phrase.lower() in node.text_content().lower():
     parent=node
     while parent is not None and not parent.xpath('.//img'):parent=parent.getparent()
     if parent is not None:candidates+=[u.replace('http:','https:') for u in parent.xpath('.//img/@src')]
   if not candidates:
    for box in root.xpath('.//*[contains(@class,"elementor-image-box-wrapper")]'):
     if phrase.lower() in box.text_content().lower():candidates += [u.replace('http:','https:') for u in box.xpath('.//img/@src')]
   imgs=[im for im in imgs if im['url'] in candidates]
  if p['id']=='av-9-robinets-thermostatiques':
   p['issues'].append('Le visuel de la page source est celui du Hydrocontrol VTR ; association rejetée.');imgs=[]
  for im in imgs:p['gallery'].append({'file':im['file'],'sourceUrl':im['url'],'sourcePage':im['source'],'sha256':im['sha256'],'status':'source-linked'})
  if p['gallery']:p['imageFile']=p['gallery'][0]['file'];p['imageUrl']=p['gallery'][0]['sourceUrl']
  else:p['imageFile']='product-unavailable.svg';p['issues'].append('Visuel produit non confirmé.')
 if p['id']=='av-9-robinets-thermostatiques':
  approved=next((a for a in supplements if a.get('kind')=='av9-image' and 'error' not in a),None)
  if approved:
   p['gallery']=[{'file':approved['file'],'sourceUrl':approved['url'],'sourcePage':approved['sourcePage'],'sha256':approved['sha256'],'status':'manufacturer-verified'}];p['imageFile']=approved['file'];p['imageUrl']=approved['url'];p['issues']=[i for i in p['issues'] if i!='Visuel produit non confirmé.'];p['issues'].append('Visuel de gamme AV9 fourni par Oventrop ; l’aspect dépend de la variante.')
 if p['id']=='ballon-e-c-s':
  image=ROOT/'dist/assets/imported/cordivari-bolly-1-st-Im590.jpg'
  if image.exists():
   p['gallery']=[{'file':'/assets/imported/'+image.name,'sourceUrl':p['sourceUrl'],'sourcePage':'/assets/ballon-e-c-s.pdf#page=1','sha256':hashlib.sha256(image.read_bytes()).hexdigest(),'status':'manufacturer-verified'}];p['imageFile']=p['gallery'][0]['file']
 if p['id']=='regtronic-rm':p['issues'].append('La catégorie Bismart cite Regtronic RM mais utilise le lien de Regtronic RH ; aucune référence RM confirmée.')
 # Only reference presence or explicit family identity makes a PDF usable as product documentation.
 urls=page.get('pdfs',[]) if page else []
 if p['id']=='hydrocontrol-str':urls+=pages['solaire-forcee']['pdfs']
 if p['id'] in ['regusol-ph','ballon-double-echangeur']:urls=[]
 for url in dict.fromkeys(urls):
  a=assetmap.get(url);doc=docmap.get(a['file']) if a else None
  if not doc:p['issues'].append('PDF inaccessible : '+url);continue
  alltext='\n'.join(x['text'] for x in doc['pages']);n=norm(alltext);refhits=[v['reference'] for v in p['variants'] if re.search(r'(?<!\d)'+re.escape(v['reference'])+r'(?!\d)',alltext)]
  identity={'copert-et-copex-tubes-plastiques':['copert'],'raccord-a-serrage-cofit-s':['cofit'],'cofloor-systeme-de-dalle-a-plots':['cofloor'],'rouleau-isolant-pour-systeme-a-agrafage-cofloor':['cofloor'],'rail-a-serrage-pour-systeme-de-rail-a-serrage-cofloor':['cofloor'],'agrafe':['cofloor'],'ballon-e-c-s':['bolly','1 st'],'capteur-solaire':['epi','nv'],'hydrocontrol-str':['hydrocontrol str'],'regtronic-rc':['regtronic rc']}.get(p['id'],[])
  if p['id'].startswith('regumat-') and '-220-' in p['id']:identity=['regumat','220','40']
  if p['id'].startswith('regumat-') and '-280-' in p['id']:identity=['regumat','280','50']
  if p['id']=='station-de-remplissage-pour-installations-de-chauffage':identity=['station','remplissage','chauffage']
  matched=bool(refhits) or bool(identity and all(term in n for term in identity))
  if doc['sha256']==next(d['sha256'] for d in docs if d['name'].startswith('db_1402052_fr_')) and p['id']!='copert-et-copex-tubes-plastiques':matched=False
  status='family-matched' if matched else 'needs-review'
  record={'file':a['file'],'sourceUrl':url,'name':Path(url).name,'sha256':a['sha256'],'pages':len(doc['pages']),'status':status,'referenceMatches':refhits}
  if not any(d['sha256']==a['sha256'] for d in p['documents']):p['documents'].append(record)
  if not matched:p['issues'].append('PDF lié par Bismart sans correspondance produit confirmée : '+record['name'])
 p['datasheet']=next((d['file'] for d in p['documents'] if d['status']=='family-matched'),None)
 # Manufacturer brand can be confirmed directly in the matched document.
 if not p.get('brand') and any('oventrop' in norm('\n'.join(x['text'] for x in docmap[d['file']]['pages'])) for d in p['documents'] if d['status']=='family-matched'):p['brand']='Oventrop'
 p['brandEvidence']={'type':'website','url':p['sourceUrl']} if page and p.get('brand','').lower() in norm(page['text']) else ({'type':'pdf','file':p['datasheet'],'page':1} if p.get('brand') and p['datasheet'] else None)
 # Eleven manufacturer orderable tank variants: visually checked page 1, excluding accessories.
 if p['id']=='ballon-e-c-s':
  p['variants']=[v for v in p['variants'] if v.get('origin')!='manufacturer-table']
  doc=docmap[p['datasheet']];section=doc['pages'][0]['text'].split('ACCESSORIES')[0] if False else doc['pages'][0]['text']
  # Restrict to the two explicit BOLLY ordering tables, before the ELECTRIC IMMERSION HEATERS heading.
  section=section[section.index('BOLLY® 1 ST FB WB'):section.index('ELECTRIC IMMERSION HEATERS')]
  for model,ref,area,erp in re.findall(r'\b(150|200|300|400|500|800|1000|1500)\s+(31\d{11})\s+([0-9],[0-9])\s+([BC])\s*$',section,re.M):
   kind='WB' if ref.startswith('3104') else 'WC';p['variants'].append({'reference':ref,'model':model,'description':f'BOLLY® 1 ST FB {kind} · Modèle {model} · Surface échangeur {area} m² · ErP {erp}','origin':'manufacturer-table','status':'manufacturer-table-checked','sources':[{'type':'pdf','file':doc['file'],'page':1,'section':f'BOLLY 1 ST FB {kind}','sourceUrl':next(d['sourceUrl'] for d in p['documents'] if d['file']==doc['file'])}],'pdfEvidence':[]})
  assert sum(v.get('origin')=='manufacturer-table' for v in p['variants'])==11
 for v in p['variants']:
  for d in p['documents']:
   if d['status']!='family-matched':continue
   for pageDoc in docmap[d['file']]['pages']:
    if re.search(r'(?<!\d)'+re.escape(v['reference'])+r'(?!\d)',pageDoc['text']):v['pdfEvidence'].append({'file':d['file'],'page':pageDoc['page'],'method':pageDoc['method']})
  desc=v['description'];fields={}
  patterns={'DN':r'\bDN\s*(\d+)','PN':r'\bPN\s*(\d+)','dimensions':r'\b\d+(?:[.,]\d+)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*(?:[x×]\s*\d+(?:[.,]\d+)?\s*)?mm\b','connections':r'\b(?:G|R[p]?)\s*[¼½¾\d]+(?:\s*[/⁄]\s*\d+)?(?:\s*[¼½¾])?|filetage\s+(?:femelle|mâle)|extrémité de tuyau','materials':r'acier inoxydable|acier doux|laiton|bronze|cuivre|polypropylène|polystyrène expansé|PE-RT|PER\b|Polywarm(?:®)?|aluminium|polyuréthane|polyester'}
  for key,pattern in patterns.items():
   vals=list(dict.fromkeys(m.group(1) if key in ['DN','PN'] else m.group(0) for m in re.finditer(pattern,desc,re.I)))
   if vals:fields[key]=vals
  v['attributes']=fields;v['attributeSources']={k:v['sources'][0] for k in fields}
  v['referenceStatus']='present-in-manufacturer-pdf' if v['pdfEvidence'] else 'source-listed-only'
  if v['reference']=='1060208' and p['id']=='cocon-qtz':v['status']='needs-review';v['issue']='Référence aussi publiée pour Hydrocontrol VTR et absente du PDF Cocon QTZ ; ne pas utiliser pour commander.';p['issues'].append(v['issue'])
 if not p['documents']:p['issues'].append('Aucune documentation fabricant confirmée dans les sources fournies.')
 if not p['variants']:p['issues'].append('Aucune référence de variante confirmée dans les sources fournies.')
 p['verification']='source-listed-with-issues' if p['issues'] else 'source-listed'
 issues += [{'product':p['id'],'message':msg} for msg in p['issues']]
manufacturer_products = from_snapshots(ROOT, docmap) + from_static_snapshots(ROOT, docmap) + import_tb_bf(ROOT, docmap)
data['products'].extend(manufacturer_products)
for p in manufacturer_products:
 issues.extend({'product': p['id'], 'message': message} for message in p['issues'])
# Inventory all document references, without treating diagram numbers or accessories as product variants.
used={v['reference'] for p in data['products'] for v in p['variants']};candidates=[];seenHashes=set()
for d in docs:
 if d['sha256'] in seenHashes:continue
 seenHashes.add(d['sha256'])
 for page in d['pages']:
  for ref in dict.fromkeys(re.findall(r'(?<!\d)(?:\d{13}|\d{7})(?!\d)',page['text'])):
   if ref not in used:candidates.append({'reference':ref,'file':d['file'],'page':page['page'],'method':page['method'],'status':'unassigned-document-number','reason':'Peut désigner une variante, un accessoire, une notice ou un numéro de document ; association à valider.'})
counts=collections.defaultdict(list)
for p in data['products']:
 for v in p['variants']:counts[v['reference']].append(p['id'])
shared=[{'reference':ref,'products':list(dict.fromkeys(ids))} for ref,ids in counts.items() if len(set(ids))>1]
coverage=[]
for page in inventory['pages']:
 matches=[p['id'] for p in data['products'] if slug(p['sourceUrl'])==page['slug']]
 reason='canonical-product-source' if matches else 'category-or-legacy-page'
 if page['slug'].endswith('multidis-sf-sfb'):reason='duplicate-source-with-Hydrocontrol-content'
 if page['slug']=='tube-plastique':reason='legacy-Copert-reference-1402152-already-imported'
 if page.get('contentMissing'):reason='empty-product-body-needs-review'
 coverage.append({'source':page['link'],'products':matches,'disposition':reason,'rawVariantRows':len(page['variants'])})
report={'checkedAt':inventory['fetchedAt'],'scope':'Published Bismart WordPress inventory, all local PDFs and product-linked downloads. No access to private supplier inventories.','totals':{'wordpressPages':inventory['pagesTotal'],'auditedProductAndCategoryPages':len(inventory['pages']),'productFamilies':len(data['products']),'rawCanonicalWebsiteVariantRows':rawtotal,'importedVariants':sum(len(p['variants']) for p in data['products']),'manufacturerTableVariants':sum(v.get('origin')=='manufacturer-table' for p in data['products'] for v in p['variants']),'identicalRowsMerged':len(duplicates),'uniqueReferences':len(counts),'uniquePDFs':len(seenHashes),'physicalPDFPages':sum(len(d['pages']) for d in {d['sha256']:d for d in docs}.values()),'downloadedAssets':len(assets),'downloadFailures':len([a for a in assets if 'error'in a]),'matchedProductPDFs':sum(bool(p['datasheet']) for p in data['products']),'productsWithoutConfirmedImage':sum(p['imageFile']=='product-unavailable.svg' for p in data['products']),'variantsWithReferenceFoundInPDF':sum(bool(v['pdfEvidence']) for p in data['products'] for v in p['variants']),'ocrPages':sum(p['method']=='ocr' for d in {d['sha256']:d for d in docs}.values() for p in d['pages'])},'accuracyStatement':'Les références et descriptions publiées sont traçables. La présence d’une référence dans un PDF ne valide pas automatiquement toutes ses caractéristiques. Les données OCR et les associations ambiguës nécessitent une vérification humaine. Aucune garantie de précision à 100 %.','duplicates':duplicates,'sharedReferences':shared,'issues':issues,'coverage':coverage,'unassignedDocumentNumbers':candidates,'ocrReview':[{'file':d['file'],'page':p['page'],'confidence':p.get('confidence')} for d in {d['sha256']:d for d in docs}.values() for p in d['pages'] if p['method']=='ocr']}
report['checkedAt'] = max(report['checkedAt'], *(p['provenance']['checkedAt'] for p in manufacturer_products))
report['scope'] += ' Includes Pettinaroli product pages, associated technical sheets and the order-code tables in the manufacturer catalogues.'
report['totals']['manufacturerWebVariants'] = sum(len(p['variants']) for p in manufacturer_products)
report['totals']['downloadedAssets'] += len({file for p in manufacturer_products for file in [p['imageFile'], *(d['file'] for d in p['documents'])]})
for p in manufacturer_products:
 coverage.append({'source': p['sourceUrl'], 'products': [p['id']], 'disposition': 'Pettinaroli · variantes du modèle sélectionné', 'rawVariantRows': len(p['variants'])})
write('data.json',data);write('import-report.json',report)
# Search only uses documents associated with the product family; unrelated PDFs remain in the audit.
searchdocs={d['file']:{'file':d['file'],'pages':[{k:p[k] for k in ['page','text','method']} for p in d['pages']]} for d in docs}
index={'updatedAt':inventory['fetchedAt'],'products':[]}
for p in data['products']:
 obj={k:p.get(k) for k in ['id','name','model','brand','series','category','equipment','description','summary','imageFile','variants','datasheet','verification','issues','sourceUrl']};obj['documents']=[{**d,'pagesText':searchdocs[d['file']]['pages']} for d in p['documents'] if d['status']=='family-matched'];index['products'].append(obj)
write('dist/assets/catalogue-index.json',index)
write('dist/assets/import-report.json',report)
print(json.dumps(report['totals'],indent=2));print('Issues',len(issues),'Unassigned document numbers',len(candidates))
