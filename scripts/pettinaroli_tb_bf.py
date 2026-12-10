"""Import the selected TB and LUG valves from cached manufacturer listings and PDFs."""
import hashlib
import re
from pathlib import Path
from urllib.parse import urljoin

from lxml import html
from pettinaroli import BASE

THERMAL = ('tb20', 'tb30', 'tb50')
BUTTERFLY = ('bf3se-l', 'bf3seal', 'bf3se-g')
MODELS = THERMAL + BUTTERFLY
ASSETS = '/assets/pettinaroli/'
CATALOGUE = BASE + '/fileadmin/Pettinaroli_Worldwide/Commercial_Documents_Worldwide/Catalogs_PDF/Catalogue_France_2024_r.pdf'


def pdf_source(doc, page):
    return dict(type='pdf', file=doc['file'], page=page, sourceUrl=doc['sourceUrl'])


def document(docs, file, url, title):
    pdf = docs[file]
    return dict(file=file, name=title, sourceUrl=url, sha256=pdf['sha256'],
                pages=len(pdf['pages']), status='family-matched', referenceMatches=[])


def thermal_variants(model, documents, docs, web):
    sheet, order_table = documents
    order = pdf_source(order_table, 1)
    spec = pdf_source(sheet, 2 if model == 'TB50' else 1)
    drawing = pdf_source(sheet, 1)
    text = docs[order['file']]['pages'][0]['text'].split(model+'/2')[0]
    table = docs[sheet['file']]['pages'][0]['text']
    codes = re.findall(r'(1/2|3/4)” F x (?:1/2|3/4)” F\s+1\s+(\d{10}C)', text)
    if model in ('TB20', 'TB30'):
        assert len(codes) == 4
        codes = codes[(0 if model == 'TB20' else 1)::2]
    assert [size for size, code in codes] == ['1/2','3/4']
    result = []
    for size, code in codes:
        glyph = '½' if size == '1/2' else '¾'
        # The first F x F table describes the valve itself, without an optional actuator.
        row = re.search(r'F\s*x\s*F\s+' + glyph + r'”\s+EN10226-1\s+([\d.]+(?:[ \t]+[\d.]+){7})',table)
        length, _, _, height, _, _, _, weight = row[1].split()
        attrs = dict(dimensions=[size+'”'], connections=['FxF', 'EN10226-1'], PN=['16'],
                     materials=['Laiton CW511L'])
        attrs.update({'Longueur L':[length+' mm'], 'Hauteur H':[height+' mm'], 'Poids':[weight+' g'],
                     'Température maximale':['90°C'], 'Plage de pré-réglage':['35°- 60°C'], 'Kv max':['1,80']})
        if model == 'TB30':
            attrs['Température de désinfection'] = ['70°C']
        sources = {k:spec for k in attrs}
        for key in ('dimensions','connections','Longueur L','Hauteur H','Poids'):
            sources[key] = drawing
        sources.update({'PN':web, 'Kv max':web})
        result.append(dict(reference=code, origin='manufacturer-table', status='source-listed',
            description=f'{model} · {size}” F x {size}” F', attributes=attrs, attributeSources=sources,
            sources=[web, order, drawing] + ([spec] if spec != drawing else []),
            referenceStatus='present-in-manufacturer-pdf',
            pdfEvidence=[dict(file=order['file'],page=1,method='embedded-text')]))
    order_table['referenceMatches'] = [v['reference'] for v in result]
    return result


def butterfly_variants(model, tree, sheet, docs, web):
    gear = model == 'BF3SE-G'
    ansi = model == 'BF3SEAL'
    dim = pdf_source(sheet, 3 if gear else 2)
    spec = pdf_source(sheet,1)
    table = docs[sheet['file']]['pages'][dim['page']-1]['text']
    # Use the DN row to align the face-to-face dimension and weight columns.
    def values(label):
        return re.search(r'^\s*'+label+r'[ \t]+([\d. \t]+)$',table,re.M)[1].split()
    mapping = dict(zip(values('DN'),zip(values('F'),values(r'Poids\* \[kg\]'),strict=True),strict=True))
    variants = []
    for pos,row in enumerate(tree.xpath('//*[@id="technical_data"]//tr'),1):
        cells = [td.text_content().strip() for td in row.xpath('./td')]
        if not cells:
            continue
        size, dn = re.fullmatch(r'(.+?)\s*-\s*DN\s*(\d+)',cells[0]).groups()
        code = cells[1] if len(cells)>1 else ''
        assert not code or re.fullmatch(r'\d{10}C',code)
        face, weight = mapping[dn]
        attrs = dict(DN=[dn], dimensions=[size], connections=['ANSI Class 150' if ansi else 'EN 1092-2 PN16'],
                     materials=['Fonte ductile EN GJS 400-15'])
        attrs.update({'Disque':['Acier inox AISI316'],'Siège':['EPDM'],'Montage moteur':['ISO 5211'],
                      'Commande':['Réducteur manuel' if gear else 'Levier en fonte'],
                      'Épaisseur F':[face+' mm'], 'Poids':[weight+' kg']})
        if not ansi:
            attrs['PN'] = ['16']
        source = dict(web,selector=f'#technical_data tr:nth-child({pos})')
        fields = {k:spec for k in attrs}
        fields.update({'DN':source,'dimensions':source,'Épaisseur F':dim,'Poids':dim,'Commande':web})
        variants.append(dict(reference=code or f'{model} DN {dn}', description=f'{model} · DN {dn} · {size}',
            origin='manufacturer-website' if code else 'documented-size',status='source-listed',
            referenceStatus='source-listed-only' if code else 'size-only',attributes=attrs,
            attributeSources=fields,sources=[source,spec,dim],pdfEvidence=[]))
    assert len(variants)==8 and len({v['reference'] for v in variants})==8
    return variants


def import_tb_bf(root, docs):
    products = []
    for slug in MODELS:
        model = slug.upper()
        thermal = slug in THERMAL
        category = 'eau/vannes-dequilibrage-thermique-tbv' if thermal else 'solutions-hvac-a-brides/butterfly-valves'
        url = f'{BASE}/fr/catalog/{category}/{slug}/'
        snapshot = f'sources/pettinaroli/{slug}.html'
        raw = (root/snapshot).read_text()
        tree = html.fromstring(raw)
        assert tree.xpath('//h2[normalize-space(.)=$model]',model=model)
        web = dict(type='website',url=url,file=snapshot)
        img = re.search(r'background-image:\s*url\((/fileadmin/Product_pictures/[^)]+)\)',raw)[1]
        image_file = ASSETS + Path(img).name
        desc = ' '.join(tree.xpath('string(//div[contains(@style,"font-weight:800; font-size:16px;")])').split())
        links = list(dict.fromkeys(tree.xpath('//a[starts-with(@href,"/fileadmin/") and contains(@href,".pdf")]/@href')))
        path, = [link for link in links if '/Technical_sheets/' in link]
        sheet = document(docs,ASSETS+Path(path).name,BASE+path,'Fiche technique · '+model)
        documents = [sheet]
        issues = []
        if thermal:
            page = 121 if model=='TB50' else 120
            documents.append(document(docs,ASSETS+f'Catalogue-France-2024-p{page}.pdf',
                  CATALOGUE+f'#page={page}',f'Codes de commande · catalogue France, page {page}'))
            variants = thermal_variants(model,documents,docs,web)
        else:
            variants = butterfly_variants(model,tree,sheet,docs,web)
            missing = [v['attributes']['DN'][0] for v in variants if v['referenceStatus']=='size-only']
            if missing:
                issues.append('Codes de commande à confirmer pour les diamètres DN '+', '.join(missing)+'.')
            if slug == 'bf3se-g':
                issues.append('Le tableau dimensionnel inclut aussi DN 125 et 150. La page produit et la description fabricant donnent DN 200 à 600 pour ce modèle.')
            else:
                issues.append('Les DN 32 et 40 figurent dans le tableau dimensionnel et sur la page produit. La description de la fiche commence à DN 50. Disponibilité à confirmer.')
        products.append(dict(id='pettinaroli-'+slug, model=model, name=model, series=model, brand='Pettinaroli',
            equipment='tbv' if thermal else 'butterfly',category='regulation',description=desc,summary=desc,
            imageFile=image_file,imageUrl=BASE+img,gallery=[dict(file=image_file,sourceUrl=BASE+img,sourcePage=url,
                status='manufacturer-verified',sha256=hashlib.sha256((root/'dist'/image_file[1:]).read_bytes()).hexdigest())],
            sourceUrl=url,brandEvidence=web,specs=[],variants=variants,documents=documents,
            datasheet=sheet['file'], datasheetOriginal=sheet['sourceUrl'], issues=issues,
            verification='source-listed-with-issues' if issues else 'source-listed',
            resources=[dict(url=urljoin(BASE,link),name=Path(link).name) for link in links if link!=path],
            provenance=dict(page=url,snapshot=snapshot,checkedAt='2026-12-10',publisher='Pettinaroli')))
    return products
