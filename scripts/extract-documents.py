"""Extract physical PDF pages and retain source hashes for reproducible search/provenance."""
from pathlib import Path
import json,hashlib,subprocess
ROOT=Path(__file__).resolve().parents[1]
def extract():
 docs=[]
 for path in sorted((ROOT/'dist').rglob('*.pdf')):
  result=subprocess.run(['pdftotext','-enc','UTF-8','-layout',str(path),'-'],capture_output=True,text=True,errors="replace")
  parts=result.stdout.split('\f');parts=parts[:-1] if parts and not parts[-1].strip() else parts
  pages=[{'page':i+1,'text':text.strip(),'method':'embedded-text' if len(text.strip())>=30 else 'ocr-required'} for i,text in enumerate(parts)]
  docs.append({'id':hashlib.sha256(path.read_bytes()).hexdigest()[:16],'file':'/'+str(path.relative_to(ROOT/'dist')),'name':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'bytes':path.stat().st_size,'pages':pages,'error':result.stderr.strip() if result.returncode else None})
 (ROOT/'sources/documents.json').write_text(json.dumps(docs,ensure_ascii=False,indent=2))
 print('PDF files:',len(docs),'pages:',sum(len(d['pages']) for d in docs),'OCR required:',[(d['name'],p['page']) for d in docs for p in d['pages'] if p['method']=='ocr-required'])
if __name__=='__main__':extract()
