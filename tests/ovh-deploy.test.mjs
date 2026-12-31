import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('production SEO metadata, robots.txt, sitemap.xml, and noindex guards are consistent', () => {
  const robots = fs.readFileSync('dist/robots.txt', 'utf8');
  assert.match(robots, /Sitemap: https:\/\/www\.bismart\.tn\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(robots, /Disallow: \/rapport-import\//);

  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
  assert.ok(sitemap.includes('https://www.bismart.tn/'));
  assert.ok(!sitemap.includes('chatgpt.site'));
  assert.ok(!sitemap.includes('/rapport-import/'));
  assert.ok(!sitemap.includes('/404.html'));

  const home = fs.readFileSync('dist/index.html', 'utf8');
  assert.ok(home.includes('<meta name="robots" content="index,follow">'));
  assert.ok(home.includes('<link rel="canonical" href="https://www.bismart.tn/">'));

  const notFound = fs.readFileSync('dist/404.html', 'utf8');
  assert.ok(notFound.includes('<meta name="robots" content="noindex,nofollow">'));

  const report = fs.readFileSync('dist/rapport-import/index.html', 'utf8');
  assert.ok(report.includes('<meta name="robots" content="noindex,nofollow">'));
});

test('legacy redirects are deduplicated and point to the right destinations', () => {
  const redirects = JSON.parse(fs.readFileSync('redirects.json', 'utf8'));
  const fromList = redirects.map(r => r.from);
  assert.equal(fromList.length, new Set(fromList).size, 'Duplicate redirect sources found');

  const byFrom = new Map(redirects.map(r => [r.from, r.to]));
  assert.equal(byFrom.get('/local-chaufferie/'), '/solutions/chaufferie/');
  assert.equal(byFrom.get('/solaire-forcee/'), '/solutions/solaire/');
  assert.equal(byFrom.get('/schemas-interactifs/'), '/solutions/');

  const localChaufferieHtml = fs.readFileSync('dist/local-chaufferie/index.html', 'utf8');
  assert.ok(localChaufferieHtml.includes('/solutions/chaufferie/'));
  assert.ok(!localChaufferieHtml.includes('/produits/regtronic-rm/'));
});

test('OVH .htaccess and PHP API endpoints are generated cleanly', () => {
  assert.ok(fs.existsSync('dist/api/chat.php'));
  assert.ok(fs.existsSync('dist/api/quote.php'));
  const htaccess = fs.readFileSync('dist/.htaccess', 'utf8');
  assert.ok(htaccess.includes('ErrorDocument 404 /404.html'));
  assert.ok(htaccess.includes('RewriteRule ^api/chat/?$ api/chat.php [L,QSA]'));
  assert.ok(htaccess.includes('RewriteRule ^api/quote/?$ api/quote.php [L,QSA]'));
  assert.ok(htaccess.includes('HTTP:X-Forwarded-Proto'));
  assert.ok(htaccess.includes('RewriteRule ^local-chaufferie/?$ /solutions/chaufferie/ [R=301,L]'));
  assert.ok(htaccess.includes('RewriteRule ^solaire-forcee/?$ /solutions/solaire/ [R=301,L]'));
  assert.ok(!/^\s*Options\s/m.test(htaccess), 'Avoid Options directives that can trigger 500 on OVH');

  const contact = fs.readFileSync('dist/contact/index.html', 'utf8');
  assert.ok(contact.includes('name="website"'), 'Contact form must include honeypot field');
  assert.ok(contact.includes('value="direct"'), 'Contact form must offer direct quote submission');
  assert.ok(contact.includes('id="quote-success"'), 'Contact form must include confirmation block');
});

test('AV9 uses compressed WebP and newly added hero/solution photos ship responsive srcset', () => {
  const av9 = fs.readFileSync('dist/produits/av-9-robinets-thermostatiques/index.html', 'utf8');
  assert.ok(av9.includes('/assets/imported/av9-manufacturer.webp'));
  assert.ok(!av9.includes('av9-manufacturer.jpg'));
  for (const page of ['dist/catalogue/index.html', 'dist/a-propos/index.html', 'dist/contact/index.html', 'dist/documentation/index.html']) {
    const html = fs.readFileSync(page, 'utf8');
    const heroImg = html.match(/<img[^>]+fetchpriority="high"[^>]*>/)?.[0] || '';
    assert.ok(heroImg.includes('srcset='), `${page}: hero image missing responsive srcset`);
  }
});

test('/a-propos/ displays live catalogue counts and all 5 partners', () => {
  const about = fs.readFileSync('dist/a-propos/index.html', 'utf8');
  assert.ok(about.includes('<strong class="accent">63</strong><span>Gammes thermiques</span>'));
  assert.ok(about.includes('<strong>403</strong><span>Références catalogue</span>'));
  assert.ok(about.includes('<strong class="accent">5</strong><span>Partenaires Européens</span>'));
  assert.ok(about.includes('Pettinaroli'));
});

test('product pages expose technical support cleanly without linking to internal /rapport-import/', () => {
  const cocon = fs.readFileSync('dist/produits/cocon-qtz/index.html', 'utf8');
  assert.ok(!cocon.includes('/rapport-import/'), 'Product pages must not link to internal /rapport-import/');
  assert.ok(cocon.includes('id="support-technique"'));
  const home = fs.readFileSync('dist/index.html', 'utf8');
  assert.ok(home.includes('class="product-basket"'), 'Homepage should include the site-wide quote drawer');
});
