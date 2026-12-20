"""Regenerate product sheets and reviewed PDF previews. Run from project root with reportlab, pillow and pypdfium2."""
from pathlib import Path
from xml.sax.saxutils import escape
import json
import pypdfium2 as pdf
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from PIL import Image
ps=json.loads(Path("data.json").read_text("utf8"))["products"]
assets=Path("dist/assets")
out=assets/"selection"
out.mkdir(exist_ok=True)
# Supplier page numbers, keyed by source file prefix (not by product order).
pages={"04ac5535":3,"0993890d":3,"179092d0":1,"1d215355":2,"3716223b":4,"389d8b06":3,"470498a5":4,"48c5543d":1,"4b1711c9":2,"4d3a5fb4":2,"5170d39d":4,"559e54b8":1,"55a8d3e0":2,"5e6aff9d":7,"65caa930":1,"6abf2d0c":1,"7db17dfe":1,"8b3821f6":2,"8fdba14d":0,"97815d87":5,"9aa15428":1,"a24c4b06":4,"a42d3316":1,"a9f6035d":3,"aa173b48":3,"c2a315f3":3,"d1b987ed":3,"e5bc95af":2,"f6919e13":1,"f6b08d88":2,"f6db967b":1,"Catalogu":0,"SB1N-SB1":0,"STF0313_":2,"STF0314_":2,"STF0363_":2,"STF0459_":1,"STF0460_":1,"STF0461_":1,"STF0492_":2,"STF0582_":3}
for font in ['regular','bold']:pdfmetrics.registerFont(TTFont(font,str(assets/f'manrope-{font}.ttf')))
views={}
for p in ps:
 for d in p['documents']:
  f=d['file']
  key=Path(f).name[:8]
  n=pages.get(key)
  if not n or d['status']!='family-matched' or f in views:continue
  doc=pdf.PdfDocument('dist'+f)
  views[f]=[]
  for num in ([3,5] if key=='97815d87' else [n]):
   page=doc[num-1]
   img=page.render(scale=2100/max(page.get_size())).to_pil()
   name=f'{key}-{num}'
   img.save(out/(name+'.webp'),quality=90)
   img.thumbnail((175,200))
   img.save(out/(name+'-sm.webp'),quality=86)
   views[f].append(dict(name=name,page=num))
 c=Canvas(str(out/(p['id']+'.pdf')),pagesize=(595,842),pageCompression=1)
 c.setTitle('Bismart — '+p['name'])
 def text(x,y,s,size=10,font='regular',color='#101820'):
  c.setFont(font,size);c.setFillColor(color);c.drawString(x,y,s)
 def para(s,w,size=10,font='regular'):
  a=Paragraph(escape(s),ParagraphStyle('line',fontName=font,fontSize=size,leading=size*1.36,textColor='#182633'))
  a.wrap(w,9999)
  return a
 def head():
  c.drawImage(str(assets/'logo-bismart.png'),40,764,124,44,mask='auto',preserveAspectRatio=True)
  text(370,782,'FICHE DE SÉLECTION    /    '+str(c.getPageNumber()).zfill(2),10,'bold')
  c.setFillColor('#f47721');c.rect(40,750,515,2,fill=1,stroke=0)
  text(40,723,(p['brand'] or 'Bismart').upper(),10,'bold','#a93d08')
  title=para(p['name'],510,19,'bold')
  title.drawOn(c,40,710-title.height)
  text(40,31,'Bismart Tunisie     /     commercial@bismart.tn     /     +216 92 444 736',9)
  return 692-title.height
 y=head()
 desc=para(p['description'].split('. ')[0].rstrip('.')+'.',355)
 y-=max(115,desc.height)
 desc.drawOn(c,40,y+max(115,desc.height)-desc.height)
 if p['imageFile'].endswith(('.jpg','.jpeg','.png','.webp')):
  im=Image.open('dist'+p['imageFile']).convert('RGB');im.thumbnail((440,340))
  c.drawImage(ImageReader(im),408,y,145,115,preserveAspectRatio=True)
 y-=30
 text(40,y,'Références à confirmer avec Bismart avant commande.',10,'bold')
 y-=20
 def table(y):
  c.setFillColor('#101820');c.rect(40,y-26,515,26,fill=1,stroke=0)
  for x,t in [(49,'Référence'),(175,'Désignation'),(513,'Qté')]:text(x,y-17,t,9,'bold','#ffffff')
  return y-26
 if p['variants']:y=table(y)
 else:text(40,y-20,'Sur consultation. Contactez Bismart pour identifier le modèle adapté.')
 for i,v in enumerate(p['variants']):
  review=v['status']=='needs-review'
  a=para(v['reference'],115,9,'bold')
  b=para(v['description']+(' — À vérifier : '+(v.get('issue') or 'référence à confirmer') if review else ''),315,9)
  h=max(a.height,b.height)+18
  if y-h<56:c.showPage();y=table(head())
  if i%2==0:c.setFillColor('#f2f5f7');c.rect(40,y-h,515,h,fill=1,stroke=0)
  a.drawOn(c,49,y-9-a.height);b.drawOn(c,175,y-9-b.height)
  if not review:c.setStrokeColor('#abb5bd');c.line(512,y-h/2-5,545,y-h/2-5)
  y-=h
 c.save()
Path('product-views.json').write_text(json.dumps(views,indent=2),'utf8')

