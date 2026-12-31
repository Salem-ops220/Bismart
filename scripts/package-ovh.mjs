import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const TARGET = path.join(ROOT, 'ovh-upload');

const origin = (process.env.SITE_ORIGIN || 'https://www.bismart.tn').replace(/\/$/, '');
const indexable = process.env.SITE_INDEXABLE ?? 'true';

console.log(`Building Bismart for OVHcloud (${origin}, indexable=${indexable})...`);
execFileSync(process.execPath, ['build.mjs'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, SITE_ORIGIN: origin, SITE_INDEXABLE: indexable }
});

// Parse excluded files from .vercelignore (archived unused videos)
const ignoredRel = new Set([
  '_redirects',
  '_headers',
  'rapport-import',
  'assets/import-report.json',
  'assets/styles.css',
  'assets/trade.css',
  'assets/assistant.css',
  'assets/assistant-page.css',
  'assets/catalogue.css',
  'assets/product-detail.css',
  'assets/refresh.css',
  'assets/discovery.css',
  'assets/identity.css',
  'assets/home.css',
  'assets/imported/av9-manufacturer.jpg',
  '.env',
  '.env.local',
  '.bismart.env'
]);

const vercelIgnorePath = path.join(ROOT, '.vercelignore');
if (fs.existsSync(vercelIgnorePath)) {
  for (const raw of fs.readFileSync(vercelIgnorePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const normalized = line.replace(/^dist\//, '').replace(/^\//, '').replace(/\/$/, '');
    if (normalized) ignoredRel.add(normalized);
  }
}

fs.rmSync(TARGET, { recursive: true, force: true });
fs.mkdirSync(TARGET, { recursive: true });

let copiedFiles = 0;
let copiedBytes = 0;
let skippedFiles = 0;
let skippedBytes = 0;

function shouldSkip(relPosix) {
  if (ignoredRel.has(relPosix)) return true;
  for (const entry of ignoredRel) {
    if (relPosix.startsWith(entry + '/')) return true;
  }
  return false;
}

function walk(srcDir, relBase = '') {
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const relPosix = relBase ? `${relBase}/${entry.name}` : entry.name;
    const dstPath = path.join(TARGET, relPosix);

    if (shouldSkip(relPosix)) {
      if (entry.isDirectory()) {
        countSkippedDir(srcPath);
      } else {
        skippedFiles++;
        skippedBytes += fs.statSync(srcPath).size;
      }
      continue;
    }

    if (entry.isDirectory()) {
      fs.mkdirSync(dstPath, { recursive: true });
      walk(srcPath, relPosix);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
      copiedFiles++;
      copiedBytes += fs.statSync(srcPath).size;
    }
  }
}

function countSkippedDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) countSkippedDir(p);
    else if (entry.isFile()) {
      skippedFiles++;
      skippedBytes += fs.statSync(p).size;
    }
  }
}

walk(DIST);

// Verify critical OVH files exist in export
const required = [
  'index.html',
  '404.html',
  '.htaccess',
  'robots.txt',
  'sitemap.xml',
  'api/chat.php',
  'api/quote.php',
  'assets/catalogue-lite.json',
  'assets/catalogue-lite.json.bin'
];
for (const rel of required) {
  const full = path.join(TARGET, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required OVH file: ${rel}`);
  }
}

const fmtMB = bytes => (bytes / (1024 * 1024)).toFixed(2) + ' MB';
console.log(`\nOVH upload package ready in: ${TARGET}`);
console.log(`  Copied : ${copiedFiles} files (${fmtMB(copiedBytes)})`);
console.log(`  Skipped: ${skippedFiles} unused/internal files (${fmtMB(skippedBytes)} saved)`);
console.log(`  Origin : ${origin}`);
console.log(`  Robots : ${indexable !== 'false' ? 'indexable (sitemap enabled)' : 'noindex'}`);
console.log('\nUpload the CONTENTS of ovh-upload/ into your OVH www/ directory via SFTP.');
