"""Static balancing valves from the French product pages and manufacturer tables."""
import hashlib
import re
from urllib.parse import urljoin

from lxml import html

MODELS = {'terminator-g': 'Terminator G', 'sb1n': 'SB1N', 'sb1na': 'SB1NA'}
BASE = 'https://www.pettinaroli.com'
CATEGORY = '/fr/catalog/hvac/vannes-dequilibrage-statique-dpcv/'
ASSETS = '/assets/pettinaroli/'
SHEET = 'STF0492_SB1N-SB1NA_rev02_05-03-2025.pdf'
CODES = 'SB1N-SB1NA-catalogue-p71.pdf'
CATALOGUE = 'https://new.pettinaroli.com/fileadmin/Pettinaroli_Worldwide/Commercial_Documents_Worldwide/Catalogs/Catalogo_SPA_LATAM_2024_1.1_r.pdf#page=71'


def order_codes(text, model):
    codes = {}
    for line in text.splitlines():
        if line.startswith('DN ') and line.count('DN ') == 2:
            column = line.split('DN ')[1 if model == 'SB1N' else 2]
            match = re.fullmatch(r'(\d+)\s+1\s+(\d+C)\s*', column)
            if match:
                codes[match[1]] = match[2]
    assert len(codes) == (8 if model == 'SB1N' else 3)
    return codes


def dimensions(text):
    # Each table restarts with a DN header. A, H, and weight share its column order.
    sizes = {}
    dns = []
    for line in text.splitlines():
        header = re.search(r'\bDN\s+([\d ]+)Notes', line)
        if header:
            dns = header[1].split()
            sizes.update({dn: {} for dn in dns})
            continue
        row = re.search(r'\b(A|H|Poids)\s+([\d][\d., ]*)', line)
        if dns and row:
            field, unit = {'A': ('Longueur A', 'mm'), 'H': ('Hauteur H', 'mm'),
                           'Poids': ('Poids', 'kg')}[row[1]]
            values = row[2].split()
            if len(values) == len(dns):
                for dn, value in zip(dns, values):
                    sizes[dn][field] = [value + ' ' + unit]
    assert len(sizes) == 10 and all(len(attrs) == 3 for attrs in sizes.values())
    return sizes


def sb_variants(model, docs, source_url):
    filename = ASSETS + SHEET
    dim_page = 2 if model == 'SB1N' else 3
    pages = docs[filename]['pages']
    codes = order_codes(docs[ASSETS + CODES]['pages'][0]['text'], model)
    def source(page):
        return dict(type='pdf', file=filename, page=page, sourceUrl=source_url)
    code_source = dict(type='pdf', file=ASSETS + CODES, page=1, sourceUrl=CATALOGUE, originalPage=71)
    result = []
    for dn, dims in dimensions(pages[dim_page-1]['text']).items():
        flange = 'EN 1092-2 PN16' if model == 'SB1N' else 'ANSI125 B16.1'
        material = 'Fonte EN GJL 250' if int(dn) <= 200 else 'Fonte EN GJS 400-15'
        assert flange in pages[0]['text'] and material in pages[3]['text']
        attrs = dict(DN=[dn], connections=[flange], materials=[material])
        attrs.update({'Pression max.': ['16 bar'], 'Température min.': ['-10 °C'],
                      'Température max.': ['120 °C' if int(dn) <= 200 else '110 °C']})
        if model == 'SB1N':
            attrs['PN'] = ['16']
        field_sources = {key: source(1) for key in attrs}
        field_sources.update({'materials': source(4), 'DN': source(dim_page)})
        field_sources.update({key: source(dim_page) for key in dims})
        code = codes.get(dn)
        label = f'{model} DN {dn}'
        result.append(dict(reference=code or label, description=f'{label} · {flange}',
            origin='manufacturer-table' if code else 'documented-size', status='source-listed',
            referenceStatus='present-in-manufacturer-pdf' if code else 'size-only',
            attributes={**attrs, **dims}, attributeSources=field_sources,
            sources=([code_source] if code else []) + [source(1), source(dim_page), source(4)],
            pdfEvidence=[dict(file=ASSETS+CODES,page=1,method='embedded-text')] if code else []))
    return result


def from_static_snapshots(root, docs):
    products = []
    for slug, model in MODELS.items():
        snapshot = f'sources/pettinaroli/{slug}.html'
        raw = (root / snapshot).read_text()
        tree = html.fromstring(raw)
        assert tree.xpath('//h2[normalize-space(.)=$model]', model=model)
        url = BASE + CATEGORY + slug + '/'
        web = dict(type='website', file=snapshot, url=url)
        image_path = re.search(r'background-image:\s*url\((/fileadmin/Product_pictures/[^)]+)\)', raw)[1]
        image_file = ASSETS + image_path.split('/')[-1]
        image_url = urljoin(BASE, image_path)
        description = ' '.join(tree.xpath('string(//div[contains(@style,"font-weight:800; font-size:16px;")])').split())
        documents = []
        if slug == 'terminator-g':
            assert 'ANSI' in description and 'fonte' in description
            variants = []
            for td in tree.xpath('//*[@id="technical_data"]//tr/td[1]'):
                size = td.text_content().strip()
                attrs = dict(dimensions=[size], connections=['Brides ANSI'], materials=['Fonte'])
                variants.append(dict(reference=f'{model} {size}', description=f'{model} · {size}',
                    origin='documented-size', status='source-listed', referenceStatus='size-only',
                    attributes=attrs, attributeSources={key:web for key in attrs}, sources=[web], pdfEvidence=[]))
            assert len(variants) == 7
            issues = ['La page fabricant indique sept dimensions. Les codes de commande et la fiche PDF restent à confirmer.']
        else:
            pdf_path = '/fileadmin/Technical_sheets/' + SHEET
            assert tree.xpath('//a[@href=$path]',path=pdf_path)
            variants = sb_variants(model, docs, BASE + pdf_path)
            for name, link, label in [(SHEET, BASE+pdf_path, 'Fiche technique SB1N – SB1NA'),
                                       (CODES, CATALOGUE, 'Codes de commande · catalogue fabricant, page 71')]:
                doc = docs[ASSETS + name]
                documents.append(dict(file=doc['file'], sourceUrl=link, name=label, pages=len(doc['pages']),
                    sha256=doc['sha256'], status='family-matched',referenceMatches=[
                        v['reference'] for v in variants if any(e['file']==doc['file'] for e in v['pdfEvidence'])]))
            missing = ', '.join(v['attributes']['DN'][0] for v in variants if v['referenceStatus']=='size-only')
            issues = ['Code de commande à confirmer pour les diamètres DN ' + missing + '.']
        products.append(dict(id='pettinaroli-'+slug, model=model, name=model, series=model,
            equipment='static', category='regulation', brand='Pettinaroli', brandEvidence=web,
            sourceUrl=url, summary=description, description=description, specs=[], variants=variants,
            gallery=[dict(file=image_file, sourceUrl=image_url, sourcePage=url, status='manufacturer-verified',
                          sha256=hashlib.sha256((root/'dist'/image_file[1:]).read_bytes()).hexdigest())],
            imageFile=image_file, imageUrl=image_url, documents=documents, resources=[],
            datasheet=documents[0]['file'] if documents else None,
            datasheetOriginal=documents[0]['sourceUrl'] if documents else None,
            issues=issues,verification='source-listed-with-issues',
            provenance=dict(page=url,snapshot=snapshot,checkedAt='2026-12-09',publisher='Pettinaroli')))
    return products
