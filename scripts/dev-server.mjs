import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import chatHandler from '../api/chat.js';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';

// Load local .env / .env.local without external dependencies
for (const envFile of ['.env', '.env.local']) {
  const full = path.join(ROOT, envFile);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

const MIME = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`);

  if (url.pathname === '/api/chat') {
    try {
      req.body = req.method === 'POST' ? await readBody(req) : '';
      await chatHandler(req, res);
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: err?.message || 'Internal error' }));
    }
    return;
  }

  if (url.pathname === '/api/quote') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
    if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ ok: false, error: 'method_not_allowed', message: 'Méthode non autorisée.' })); return; }
    try {
      const data = JSON.parse((await readBody(req)) || '{}');
      const items = Array.isArray(data.items) ? data.items : [];
      const message = String(data.message || '').trim();
      const phone = String(data.phone || '').replace(/\D+/g, '');
      const email = String(data.email || '').trim();
      if (!items.length && message.length < 3) {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'validation', field: 'message', message: 'Ajoutez au moins un produit ou décrivez votre besoin avant d’envoyer.' }));
        return;
      }
      if (!email.includes('@') && phone.length < 6) {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'validation', field: 'phone', message: 'Indiquez votre numéro de téléphone/WhatsApp ou votre e-mail pour que notre équipe puisse vous répondre.' }));
        return;
      }
      const refId = `DEV-LOCAL-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
      console.log(`[dev /api/quote] ${refId} | ${data.name || 'Anonyme'} | ${email || data.phone} | ${items.length} produit(s)`);
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, reference: refId, mode: 'dev-preview', message: `Votre demande (${refId}) a bien été enregistrée (aperçu local — sur OVH elle sera envoyée à commercial@bismart.tn).` }));
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'invalid_json', message: 'Format JSON invalide.' }));
    }
    return;
  }

  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  let filePath = path.resolve(DIST, '.' + pathname);
  if (!filePath.startsWith(DIST)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    const notFound = path.join(DIST, '404.html');
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  if (ext === '.mp4' || ext === '.webm') {
    const size = fs.statSync(filePath).size;
    res.setHeader('Accept-Ranges', 'bytes');
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(size-1, range[2] ? Number(range[2]) : size-1);
      if (start > end) {
        res.writeHead(416, {'Content-Range': 'bytes */'+size}).end();
        return;
      }
      res.writeHead(206, {'Content-Range': 'bytes '+start+'-'+end+'/'+size, 'Content-Length': end-start+1});
      fs.createReadStream(filePath,{start,end}).pipe(res);
      return;
    }
    res.setHeader('Content-Length',size);
  }
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  const mode = process.env.GROQ_API_KEY ? 'Groq live' : process.env.GEMINI_API_KEY ? 'Gemini live' : process.env.OPENAI_API_KEY ? 'OpenAI live' : 'catalogue fallback (set GROQ_API_KEY, GEMINI_API_KEY or OPENAI_API_KEY in .env)';
  console.log(`Bismart dev server running at http://${HOST}:${PORT}/ (AI chat: ${mode})`);
});
