from pathlib import Path
import json,subprocess,os,concurrent.futures,csv
ROOT=Path(__file__).resolve().parents[1];docs=json.loads((ROOT/'sources/documents.json').read_text());tasks={}
for d in docs:
 for p in d['pages']:
  if p['method']=='ocr-required':tasks[(d['sha256'],p['page'])]=(d,p)
ocr=Path('/tmp/bismart-ocr/runtime');tmp=Path('/tmp/bismart-ocr/pages');tmp.mkdir(exist_ok=True)
env={**os.environ,'LD_LIBRARY_PATH':str(ocr/'usr/lib/x86_64-linux-gnu'),'OMP_THREAD_LIMIT':'1'}
def run(item):
 key,(d,p)=item;base=tmp/(d['id']+'-'+str(p['page']));pdf=ROOT/'dist'/d['file'].lstrip('/')
 subprocess.run(['pdftoppm','-f',str(p['page']),'-l',str(p['page']),'-scale-to','2000','-singlefile','-png',str(pdf),str(base)],capture_output=True,check=True)
 subprocess.run([str(ocr/'usr/bin/tesseract'),str(base)+'.png',str(base),'--tessdata-dir',str(ocr/'usr/share/tesseract-ocr/5/tessdata'),'-l','fra+eng','txt','tsv'],env=env,capture_output=True,check=True)
 text=base.with_suffix('.txt').read_text();rows=list(csv.DictReader(base.with_suffix('.tsv').open(),delimiter='\t'));conf=[float(x['conf']) for x in rows if x['text'].strip() and float(x['conf'])>=0]
 return key,{'text':text.strip(),'method':'ocr' if text.strip() else 'blank-or-diagram','confidence':round(sum(conf)/len(conf),1) if conf else None,'reviewRequired':bool(text.strip()),'render':str(base)+'.png'}
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:out=dict(pool.map(run,tasks.items()))
for d in docs:
 for p in d['pages']:
  if (d['sha256'],p['page']) in out:p.update(out[(d['sha256'],p['page'])])
(ROOT/'sources/documents.json').write_text(json.dumps(docs,ensure_ascii=False,indent=2))
print('OCR unique pages:',len(out));print([(key[1],v['method'],v['confidence'],len(v['text'])) for key,v in out.items()])
