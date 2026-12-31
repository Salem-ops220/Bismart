import fs from 'node:fs';
import path from 'node:path';
import { searchCatalogue } from '../dist/assets/catalogue-search.js';

const CAT_LABELS = {
  surface: 'Surface chauffante',
  chaufferie: 'Local chaufferie',
  regulation: 'Équilibrage hydraulique',
  solaire: 'Solaire thermique'
};

let cachedProducts = null;
let cachedCatalogueOverview = '';
function loadProducts() {
  if (cachedProducts) return cachedProducts;
  const litePath = path.join(process.cwd(), 'dist', 'assets', 'catalogue-lite.json');
  const raw = JSON.parse(fs.readFileSync(litePath, 'utf8'));
  cachedProducts = raw.products || [];
  // Build compact category directory so the model always knows Bismart's full product scope
  const byCat = new Map();
  for (const p of cachedProducts) {
    const label = CAT_LABELS[p.category] || p.category;
    if (!byCat.has(label)) byCat.set(label, []);
    byCat.get(label).push(`${p.name}${p.brand ? ` (${p.brand})` : ''}`);
  }
  cachedCatalogueOverview = [...byCat.entries()]
    .map(([cat, list]) => `- ${cat} (${list.length} familles) : ${list.join(', ')}`)
    .join('\n');
  return cachedProducts;
}

function summarizeMatches(products, query) {
  const cleaned = String(query || '').trim();
  if (!cleaned) return [];
  let hits = searchCatalogue(products, { query: cleaned });
  if (!hits.length) {
    // Broaden by searching individual meaningful tokens (length >= 3 or DN/PN numbers)
    const tokens = cleaned
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .split(/[^a-z0-9]+/).filter(t => t.length >= 3 || /^\d{2,}$/.test(t))
      .filter(t => !['pour', 'avec', 'dans', 'quel', 'quelle', 'quels', 'quelles', 'comment', 'besoin', 'prix', 'devis', 'bonjour', 'salut', 'merci', 'vous', 'avez', 'bismart', 'tunisie', 'est', 'sont', 'etre', 'votre', 'vos', 'notre', 'nos', 'une', 'des', 'les', 'sur', 'par', 'que', 'qui', 'quoi', 'adresse', 'showroom', 'localisation', 'contact', 'telephone', 'whatsapp', 'email', 'mail', 'horaires', 'agence', 'visite', 'maps'].includes(t));
    const scoreMap = new Map();
    for (const tok of tokens.slice(0, 6)) {
      for (const h of searchCatalogue(products, { query: tok }).slice(0, 8)) {
        const prev = scoreMap.get(h.product.id);
        scoreMap.set(h.product.id, { hit: prev?.hit || h, score: (prev?.score || 0) + (h.exact ? 5 : 1) });
      }
    }
    hits = [...scoreMap.values()].sort((a, b) => b.score - a.score).map(x => x.hit);
  }
  return hits.slice(0, 5).map(({ product: p, variants, exact }) => {
    const active = (variants?.length ? variants : p.variants).filter(v => v.status !== 'needs-review');
    const dns = [...new Set(active.flatMap(v => v.attributes?.DN || []))].sort((a, b) => Number(a) - Number(b));
    const pns = [...new Set(active.flatMap(v => v.attributes?.PN || []))].sort((a, b) => Number(a) - Number(b));
    return {
      id: p.id,
      name: p.name,
      brand: p.brand || '',
      category: CAT_LABELS[p.category] || p.category,
      summary: p.summary || p.description || '',
      url: `/produits/${p.id}/`,
      datasheet: p.datasheet || '',
      dn: dns.length > 1 ? `DN ${dns[0]}–${dns[dns.length - 1]}` : dns.length === 1 ? `DN ${dns[0]}` : '',
      pn: pns.length ? `PN ${pns.join('/')}` : '',
      exact: Boolean(exact),
      topVariants: active.slice(0, 6).map(v => ({
        reference: v.reference,
        description: v.description
      }))
    };
  });
}

function buildSystemPrompt(matches) {
  const catalogueContext = matches.length
    ? matches.map((m, i) => [
        `${i + 1}. ${m.name}${m.brand ? ` (${m.brand})` : ''} — ${m.category}`,
        `   URL: ${m.url}${m.datasheet ? ` | PDF: ${m.datasheet}` : ''}`,
        m.dn || m.pn ? `   Specs: ${[m.dn, m.pn].filter(Boolean).join(' · ')}` : '',
        `   Résumé: ${m.summary}`,
        m.topVariants.length
          ? `   Références: ${m.topVariants.map(v => `${v.reference} (${v.description})`).join('; ')}`
          : '   Références: Sur consultation technique'
      ].filter(Boolean).join('\n')).join('\n\n')
    : 'Aucun produit spécifique trouvé pour cette requête exacte. Orientez l’utilisateur vers /catalogue/ ou notre équipe technique.';

  return `Tu es « Assistant Bismart », l’ingénieur-conseil IA officiel de Bismart Tunisie — spécialiste des systèmes de chauffage, rafraîchissement de surface, local chaufferie, équilibrage hydraulique et solaire thermique.

Identité & coordonnées Bismart :
- Showroom & agence technique : 32 Avenue Habib Bourguiba, Nouvelle Ariana 2080, Tunisie
- Téléphone : +216 71 718 323 | Mobile & WhatsApp : +216 92 444 736
- Devis & commercial : commercial@bismart.tn | Conseil technique : technique@bismart.tn
- Partenaires industriels : Oventrop (Allemagne), Pettinaroli (Italie), Cordivari (Italie), Cosmosolar (Grèce), Viessmann (Allemagne).
- Outils en ligne : Catalogue filtrable (/catalogue/), Bibliothèque PDF (/documentation/), Estimateur plancher chauffant (/solutions/surface/#estimateur-plancher), Demande de devis (/contact/).

Catalogue complet Bismart (${cachedProducts?.length || 0} familles) :
${cachedCatalogueOverview}

Règles de comportement strictes :
1. Réponds de façon claire, structurée et concise (3 à 6 phrases ou puces courtes), dans la langue de l’utilisateur (français par défaut, arabe ou anglais s’il écrit dans cette langue).
2. Ne JAMAIS inventer de prix en TND/EUR, de délais, de stock, ni de références fabricant absentes du contexte injecté ci-dessous.
3. Appuie-toi en priorité sur les produits et références exactes injectés ci-dessous. Cite le nom exact de la gamme, la marque, les diamètres DN/PN et les références pertinentes.
4. Pour toute demande de prix, disponibilité ou étude détaillée, invite l’utilisateur à cliquer sur « + Devis » sur les cartes produits affichées sous ta réponse, ou à contacter l’équipe sur WhatsApp (+216 92 444 736) / page /contact/.
5. Pose 1 question de clarification technique courte (ex. DN, PN, type de bâtiment, surface m²) seulement si la demande est trop vague pour recommander une gamme précise.

Contexte produit injecté pour cette question (fiches les plus pertinentes) :
${catalogueContext}`;
}

async function callGroq(systemPrompt, messages, apiKey) {
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      max_tokens: 650,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))
      ]
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content || '';
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

async function callGemini(systemPrompt, messages, apiKey) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const res = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.3, maxOutputTokens: 550 }
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim() || '';
}

async function callOpenAI(systemPrompt, messages, apiKey) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 550,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))
      ]
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

const RATE_LIMIT_MAX = Number(process.env.CHAT_RATE_LIMIT_MAX || 20);
const RATE_LIMIT_WINDOW_MS = Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS || 10 * 60 * 1000);
const rateBuckets = new Map();

function checkRateLimit(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  const ip = (Array.isArray(fwd) ? fwd[0] : String(fwd || '')).split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets) {
      const kept = v.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
      if (kept.length) rateBuckets.set(k, kept);
      else rateBuckets.delete(k);
    }
  }
  return true;
}

function fallbackReply(matches, userText) {
  if (matches.length) {
    const top = matches[0];
    const refs = top.topVariants.slice(0, 3).map(v => v.reference).join(', ');
    return `Voici les équipements Bismart les plus pertinents pour « ${userText.slice(0, 80)} » (${matches.length} résultat${matches.length > 1 ? 's' : ''}) — notamment **${top.name}**${top.brand ? ` (${top.brand})` : ''}${refs ? ` (ex. réf. ${refs})` : ''}. Vous pouvez ouvrir les fiches ci-dessous, les ajouter à votre devis en un clic, ou nous écrire sur WhatsApp au +216 92 444 736.`;
  }
  const q = String(userText || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/\b(adresse|showroom|localisation|ou etes|ou se trouve|ariana|maps|visite|agence)\b/.test(q)) {
    return 'Le showroom et agence technique **Bismart** est situé au **32 Avenue Habib Bourguiba, Nouvelle Ariana 2080, Tunisie**. Consultez l’itinéraire sur /contact/#localisation-bismart ou appelez le **+216 71 718 323**.';
  }
  if (/\b(telephone|tel|appeler|whatsapp|contact|mail|email|joindre)\b/.test(q)) {
    return 'Vous pouvez joindre **Bismart** par téléphone au **+216 71 718 323**, sur WhatsApp au **+216 92 444 736**, par e-mail à **commercial@bismart.tn** (devis) ou **technique@bismart.tn** (conseil technique), ou via /contact/.';
  }
  if (/\b(devis|prix|tarif|cout|commander|acheter|disponibilite|stock)\b/.test(q)) {
    return 'Les prix et disponibilités sont confirmés sur devis par notre équipe commerciale. Sélectionnez vos produits depuis /catalogue/ ou préparez votre liste avec quantités, export **PDF / CSV** et envoi WhatsApp sur /contact/.';
  }
  if (/\b(marque|partenaire|fabricant|fournisseur|viessmann)\b/.test(q)) {
    return 'Bismart distribue en Tunisie des marques européennes de référence : **Oventrop** (Allemagne), **Pettinaroli** (Italie), **Cordivari** (Italie), **Cosmosolar** (Grèce) et **Viessmann** (Allemagne). Explorez toutes les gammes sur /catalogue/.';
  }
  if (/\b(plancher|surface chauffante|estimateur|m2|boucle)\b/.test(q)) {
    return 'Pour dimensionner un projet de plancher chauffant, utilisez notre estimateur interactif (longueurs de tube, boucles et composants) sur /solutions/surface/#estimateur-plancher ou explorez /catalogue/?categorie=surface.';
  }
  if (/\b(pdf|fiche|documentation|notice|manuel|catalogue)\b/.test(q)) {
    return 'Toutes nos fiches techniques et extraits catalogues fabricant vérifiés sont consultables et téléchargeables gratuitement sur /documentation/.';
  }
  return `Je n’ai pas trouvé de référence exacte pour « ${userText.slice(0, 80)} » dans notre catalogue en ligne. Essayez un nom de gamme (ex. Cocon QTZ, Hydrocontrol, Cofloor, Ballon ECS), un diamètre (DN 25) ou contactez notre équipe technique au +216 71 718 323 / WhatsApp +216 92 444 736.`;
}

function isAllowedOrigin(req) {
  const origin = String(req.headers?.origin || '').trim();
  if (!origin) return true;
  try {
    const originHost = new URL(origin).hostname.toLowerCase();
    const serverHost = String(req.headers?.host || '').replace(/:\d+$/, '').toLowerCase();
    if (serverHost && originHost === serverHost) return true;
    if (['bismart.tn', 'www.bismart.tn', 'localhost', '127.0.0.1'].includes(originHost)) return true;
    if (originHost.endsWith('.bismart.tn') || originHost.endsWith('.hosting.ovh.net')) return true;
    return false;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  if (!isAllowedOrigin(req)) {
    res.statusCode = 403;
    res.end(JSON.stringify({ error: 'Origin not allowed' }));
    return;
  }

  let body = req.body;
  if (!body || typeof body === 'string') {
    try {
      body = body ? JSON.parse(body) : {};
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      return;
    }
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const messages = rawMessages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, 1200) }))
    .filter(m => m.content.length > 0);

  const lastUser = [...messages].reverse().find(m => m.role === 'user');
  if (!lastUser) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Message required' }));
    return;
  }

  if (!checkRateLimit(req)) {
    res.statusCode = 429;
    res.end(JSON.stringify({
      error: 'rate_limited',
      reply: 'Vous avez atteint la limite temporaire de questions (20 messages / 10 min). Pour continuer immédiatement, contactez notre équipe sur WhatsApp au **+216 92 444 736** ou explorez /catalogue/.',
      products: [],
      provider: 'rate-limit'
    }));
    return;
  }

  const products = loadProducts();
  const matches = summarizeMatches(products, lastUser.content);
  const systemPrompt = buildSystemPrompt(matches);
  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  const providers = [
    groqKey ? ['groq', () => callGroq(systemPrompt, messages, groqKey)] : null,
    geminiKey ? ['gemini', () => callGemini(systemPrompt, messages, geminiKey)] : null,
    openaiKey ? ['openai', () => callOpenAI(systemPrompt, messages, openaiKey)] : null
  ].filter(Boolean);

  let reply = '';
  let provider = 'catalogue-fallback';
  for (const [name, invoke] of providers) {
    try {
      const candidate = await invoke();
      if (candidate) {
        reply = candidate;
        provider = name;
        break;
      }
    } catch (err) {
      console.error(`[api/chat] ${name} error:`, err?.message || err);
    }
  }
  if (!reply) {
    reply = fallbackReply(matches, lastUser.content);
    provider = 'catalogue-fallback';
  }

  const cards = matches.slice(0, 3).map(m => ({
    id: m.id,
    name: m.name,
    brand: m.brand,
    category: m.category,
    dn: m.dn,
    pn: m.pn,
    url: m.url,
    datasheet: m.datasheet,
    exactRef: m.exact && m.topVariants[0] ? m.topVariants[0].reference : ''
  }));

  res.statusCode = 200;
  res.end(JSON.stringify({ reply, products: cards, provider }));
}
