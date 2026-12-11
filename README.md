# Bismart local catalogue upgrade

Local preview: http://127.0.0.1:4173/catalogue/.

```sh
npm run build
npm run check
npm test
npm run dev
```

No runtime npm dependencies. Building requires Node.js 22+. The preview uses Python 3.

The catalogue includes 62 product families, 393 variant records (including one ambiguous source record withheld from quote selection), and 391 distinct references across 76 generated pages. Eleven Cordivari manufacturer table variants and Pettinaroli catalogue variants were imported and checked. One exact duplicate website row was merged. Regtronic RM remains an explicitly unconfirmed consultation item.

The import report is available at `/rapport-import/`, `import-report.json`, and `dist/assets/import-report.json`. It inventories 63 public WordPress pages, 51 product/category candidate pages, 30 distinct PDF files, 170 physical PDF pages and seven OCR text pages. Source-linked documents are distinguished from documents matched to the product family. A reference's presence in a PDF does not certify every associated specification.

The AV9 image incorrectly published by Bismart was replaced with the image from Oventrop's official AV9 product page. The tank photo was extracted from its manufacturer PDF. Regtronic RM has no confirmed image. Twelve families have no confirmed product PDF. Additional numeric strings in PDFs are recorded for review; numbers belonging to accessories, diagrams, manuals and other families are not silently converted into orderable variants. No claim of 100% data accuracy is made.

Search supports accents, punctuation, partial and exact references, manufacturer PDF text, physical PDF page links, same-variant DN/PN/material/connection filtering, and persistent URL state. Reference-specific quote selections use the existing browser-local quote store and email preparation flow. No enquiries were sent during verification.

## Updating source data

- `sources/wp-pages.json`: public WordPress page inventory.
- `sources/inventory.json` and `sources/*.html`: cached product source pages with source hashes and exact variant locations.
- `sources/assets.json`: source asset URLs, local files and SHA-256 hashes.
- `sources/documents.json`: PDF hashes and text by physical page; OCR is explicitly marked.
- `sources/manufacturer-supplements.json`: official manufacturer image source and a failed manual download recorded as unresolved.
- `data.json`: reconciled products, variants, extracted attributes and their provenance.

The Python import helpers require `lxml`; PDF extraction uses `pdftotext`/Poppler. OCR requires Tesseract and French/English language data. The current run used temporary OCR binaries under `/tmp/bismart-ocr`; they are not an application dependency. Preserve the cached extraction results when rebuilding. To repeat the audit, review the source helpers before using them; remote pages can change.

```sh
python3 scripts/fetch-sources.py
python3 scripts/fetch-assets.py
python3 scripts/extract-documents.py
# If extraction identifies image-only pages, run OCR with available Tesseract paths.
python3 scripts/ocr-documents.py
python3 scripts/import-catalogue.py
npm run build
npm run check
npm test
```

## Enquiries

The quote builder validates the form, includes selected products, and creates a reviewable email addressed to commercial@bismart.tn. Visitors send it from their own email application. Copy and text download are available. This version does not claim to deliver messages from a server. A connected transactional mail service or the existing WordPress form backend is needed for direct submission.

Product selections use browser localStorage. Contact fields are not persisted. No real enquiries were submitted during QA.

## Production domain migration

The private preview is excluded from indexing. Before replacing bismart.tn:

1. Obtain access to the existing hosting/CMS and back up the current website and database.
2. Confirm business content and contact addresses with Bismart. The source lacks verified customers, project locations, measured results, legal company identifiers, and full solar/AV9/Regtronic RM details; none were invented.
3. Configure direct form delivery if required, and update the privacy information to reflect its actual provider and retention.
4. Generate production metadata with the real origin and enable indexing:

```powershell
$env:SITE_ORIGIN = 'https://www.bismart.tn'
$env:SITE_INDEXABLE = 'true'
npm run build
npm run check
```

5. Deploy the contents of `dist/` to the domain document root. Keep the 40 legacy URL mappings in `redirects.json`. The distribution includes Cloudflare `_redirects`, Apache `.htaccess`, and complete fallback pages at the old paths. Configure real HTTP 301 redirects using the supported mechanism on the selected production host.
6. Verify production form delivery, URLs, canonical tags, sitemap, HTTPS, and mobile behavior. Submit the sitemap to the site's existing Search Console property when access is available.

DNS, original hosting, WordPress admin, email service and Search Console access were not available in this task. The original domain was not changed.

## Content provenance

The catalogue, partner logos, business contact information, technical sheets, and gallery come from the public Bismart website accessed during this task. Partners visible in the source: Oventrop, Cordivari, Cosmosolar, Viessmann. Source URLs and limitations are retained in `data.json`.

The source lists Regtronic RM using the RH page and AV9 with a `#` link. These are consultation topics rather than invented product pages. Solar has a complete enquiry page without fabricated specifications. Gallery captions describe visible installations and professional events; they do not claim named clients, locations, or energy savings.

Manrope font is distributed under the license in `dist/assets/OFL-Manrope.txt`. All Bismart and manufacturer assets remain the property of their respective owners.
