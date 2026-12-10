"""Import only the base 91, 92 and 93 from saved French manufacturer pages."""
import hashlib
import re
import unicodedata
from urllib.parse import urljoin

from lxml import html

BASE = 'https://www.pettinaroli.com'
CATEGORY = '/fr/catalog/hvac/vannes-dequilibrage-dynamique-picv/'
MODELS = {
    '91': ('EvoPICV', 'STF0314_91_rev.05_05-08-2025.pdf', 4, 12),
    '92': ('Dynasty', 'STF0363_92_rev.10_13-04-2026.pdf', 9, 20),
    '93': ('EvoPICV', 'STF0313_93_rev.06_06-08-2025.pdf', 3, 12),
}


def comparable(value):
    return unicodedata.normalize('NFKC', value.replace('”', '"')).replace('⁄', '/')


def from_snapshots(root, docs):
    products = []
    for model, (series, sheet, material_page, expected) in MODELS.items():
        snapshot = f'sources/pettinaroli/{model}.html'
        tree = html.fromstring((root / snapshot).read_text())
        url = BASE + CATEGORY + model + '/'
        description = tree.xpath('string(//div[contains(@style,"font-weight:800; font-size:16px;")]/p)').strip()
        assert description.startswith(series)
        img = f'/assets/pettinaroli/{model}.jpg'
        filename = '/assets/pettinaroli/' + sheet
        doc = docs[filename]
        pdf_url = BASE + '/fileadmin/Technical_sheets/' + sheet
        assert tree.xpath('//a[@href=$href]', href=pdf_url[len(BASE):])
        assert f'url(/fileadmin/Product_pictures/{model}.jpg)' in (root / snapshot).read_text()
        image_url = BASE + f'/fileadmin/Product_pictures/{model}.jpg'
        source = {'type': 'website', 'url': url, 'file': snapshot}
        pdf = {'type': 'pdf', 'file': filename, 'page': 1, 'sourceUrl': pdf_url}
        body = 'Laiton résistant à la corrosion CW602N'
        assert 'CW602N' in doc['pages'][material_page - 1]['text']
        variants = []
        issues = []
        for pos, row in enumerate(tree.xpath('//*[@id="technical_data"]//table[1]//tr'), 1):
            cells = [td.text_content().strip() for td in row.xpath('./td')]
            if not cells or not cells[0]:
                continue
            ref, flow, startup = cells
            code, size = ref.split(' ', 1)
            if not re.fullmatch(model + r'(?:VL|L|H)N?', code):
                continue
            row_source = dict(source, selector=f'#technical_data tr:nth-child({pos})')
            attrs = {'dimensions': [size.removesuffix(' NPT')], 'connections': ['F x F'],
                     'Débit max.': [flow], 'Démarrage max.': [startup],
                     'materials': [body], 'Pression de service max.': ['2500 kPa / 25 bar'],
                     'Température': ['-10 ÷ 120 °C']}
            if ref.endswith(' NPT'):
                attrs['connections'].append('NPT')
            sources = [row_source, pdf, dict(pdf, page=material_page)]
            attr_sources = {k: row_source for k in attrs}
            attr_sources.update({'connections': source, 'materials': sources[2],
                                 'Température': pdf, 'Pression de service max.': pdf})
            issue = None
            if ref == '92H ½”':
                issue = 'Démarrage max. du 92H ½” à confirmer. Le tableau en ligne indique 25 kPa et la fiche technique indique 30 kPa (page 1).'
                issues.append(issue)
                del attrs['Démarrage max.'], attr_sources['Démarrage max.']
            evidence = []
            if not ref.endswith(' NPT') and comparable(ref) in comparable(doc['pages'][0]['text']):
                evidence.append({'file': filename, 'page': 1, 'method': 'embedded-text'})
            variant = dict(reference=ref, description=f'{series} {ref} · {flow}', attributes=attrs,
                           attributeSources=attr_sources, sources=sources, pdfEvidence=evidence,
                           origin='manufacturer-website', status='source-listed',
                           referenceStatus='present-in-manufacturer-pdf' if evidence else 'source-listed-only')
            if issue:
                variant['issue'] = issue
            variants.append(variant)
        assert len(variants) == len({v['reference'] for v in variants}) == expected
        resource_links = list(dict.fromkeys(tree.xpath('//a[starts-with(@href,"/fileadmin/") and contains(@href,".pdf")]/@href')))
        documents = [dict(file=filename, sourceUrl=pdf_url, name=f'Fiche technique {series} {model}',
                          sha256=doc['sha256'], pages=len(doc['pages']), status='family-matched',
                          referenceMatches=[v['reference'] for v in variants if v['pdfEvidence']])]
        products.append(dict(id='pettinaroli-' + model, model=model, name=f'{series} {model}',
            brand='Pettinaroli', category='regulation', equipment='picv', series=series,
            description=description, summary=description, sourceUrl=url, brandEvidence=source,
            specs=['Connexions F x F'], variants=variants, imageFile=img, imageUrl=image_url,
            gallery=[dict(file=img, sourceUrl=image_url, sourcePage=url, status='manufacturer-verified',
                          sha256=hashlib.sha256((root / 'dist' / img[1:]).read_bytes()).hexdigest())],
            documents=documents, datasheet=filename, datasheetOriginal=pdf_url,
            resources=[{'url': urljoin(BASE, link), 'name': link.split('/')[-1]} for link in resource_links
                       if urljoin(BASE, link) != pdf_url], issues=issues,
            verification='source-listed-with-issues' if issues else 'source-listed',
            provenance=dict(page=url, snapshot=snapshot, checkedAt='2026-12-09', publisher='Pettinaroli')))
    return products
