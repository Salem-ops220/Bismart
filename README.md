# Bismart website redesign

A French website with 49 primary pages, 36 verified product families, 244 product variants, local manufacturer technical sheets, a searchable technical library, four solution pages, a project gallery, and an email quote builder. Buildless static output with no third-party runtime JavaScript or analytics. Original Bismart branding and assets are preserved.

## Preview and build

Requires Node.js 20+ to regenerate pages. No npm installation is needed.

```powershell
npm run build
npm run check
npm run dev
```

Open http://127.0.0.1:4173/. Serve `dist/` as the document root; opening HTML files directly will not resolve the root-relative links.

Product information is in `data.json`, page components and copy in `build.mjs`, shared styles in `dist/assets/styles.css`, and browser interactions in `dist/assets/app.js`. Technical documents retain their original WordPress upload paths under `dist/wp-content/uploads/`.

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
