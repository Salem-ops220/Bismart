<?php
declare(strict_types=1);
ini_set('display_errors', '0');

/**
 * Bismart AI Assistant — OVHcloud Apache/PHP 8.x endpoint.
 * Routed from POST /api/chat via .htaccess.
 *
 * API keys are loaded from (first match wins):
 *   1. Process environment variables (GROQ_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY)
 *   2. Parent of webroot (recommended on OVH, outside www/):
 *        ../.bismart-env.php  (returns array)
 *        ../.bismart.env      (KEY=VALUE lines)
 *        ../.env
 *   3. Webroot fallback (blocked by .htaccess):
 *        ./.bismart.env or ./.env
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

function sendJson(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function isAllowedOrigin(): bool {
    $origin = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    if ($origin === '') {
        return true;
    }
    $parsed = parse_url($origin);
    $originHost = strtolower((string)($parsed['host'] ?? ''));
    if ($originHost === '') {
        return false;
    }
    $serverHost = strtolower((string)preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
    if ($serverHost !== '' && $originHost === $serverHost) {
        return true;
    }
    $allowedExact = ['bismart.tn', 'www.bismart.tn', 'localhost', '127.0.0.1'];
    if (in_array($originHost, $allowedExact, true)) {
        return true;
    }
    if (str_ends_with($originHost, '.bismart.tn') || str_ends_with($originHost, '.hosting.ovh.net')) {
        return true;
    }
    return false;
}

if (!isAllowedOrigin()) {
    sendJson(403, ['error' => 'Origin not allowed']);
}

function parseDotEnvFile(string $path): array {
    $vars = [];
    if (!is_file($path) || !is_readable($path)) {
        return $vars;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return $vars;
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $eq = strpos($trimmed, '=');
        if ($eq === false || $eq <= 0) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $eq));
        $val = trim(substr($trimmed, $eq + 1));
        if ((str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))) {
            $val = substr($val, 1, -1);
        }
        if ($key !== '') {
            $vars[$key] = $val;
        }
    }
    return $vars;
}

function loadConfig(): array {
    $config = [];
    $webRoot = dirname(__DIR__);
    $parentDir = dirname($webRoot);

    $candidates = [
        $webRoot . DIRECTORY_SEPARATOR . '.env',
        $webRoot . DIRECTORY_SEPARATOR . '.bismart.env',
        $parentDir . DIRECTORY_SEPARATOR . '.env',
        $parentDir . DIRECTORY_SEPARATOR . '.bismart.env',
        $parentDir . DIRECTORY_SEPARATOR . '.bismart-env.php',
    ];

    foreach ($candidates as $file) {
        if (!is_file($file) || !is_readable($file)) {
            continue;
        }
        if (str_ends_with($file, '.php')) {
            $loaded = include $file;
            if (is_array($loaded)) {
                foreach ($loaded as $k => $v) {
                    if (is_string($k) && (is_string($v) || is_int($v) || is_float($v))) {
                        $config[$k] = (string)$v;
                    }
                }
            }
        } else {
            foreach (parseDotEnvFile($file) as $k => $v) {
                $config[$k] = $v;
            }
        }
    }

    $keys = [
        'GROQ_API_KEY', 'GROQ_MODEL',
        'GEMINI_API_KEY', 'GEMINI_MODEL',
        'OPENAI_API_KEY', 'OPENAI_MODEL',
        'CHAT_RATE_LIMIT_MAX', 'CHAT_RATE_LIMIT_WINDOW_MS',
    ];
    foreach ($keys as $k) {
        $envVal = getenv($k);
        if ($envVal !== false && trim((string)$envVal) !== '') {
            $config[$k] = trim((string)$envVal);
        }
    }
    return $config;
}

function getClientIp(): string {
    $fwd = (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    if ($fwd !== '') {
        $first = trim(explode(',', $fwd)[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) {
            return $first;
        }
    }
    $remote = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    return filter_var($remote, FILTER_VALIDATE_IP) ? $remote : 'unknown';
}

function checkRateLimit(array $config): bool {
    $max = max(1, (int)($config['CHAT_RATE_LIMIT_MAX'] ?? 20));
    $windowMs = max(1000, (int)($config['CHAT_RATE_LIMIT_WINDOW_MS'] ?? 600000));
    $windowSec = $windowMs / 1000.0;
    $now = microtime(true);

    $ip = getClientIp();
    $dir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'bismart-chat-rl';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    $file = $dir . DIRECTORY_SEPARATOR . hash('sha256', $ip) . '.json';
    $fp = @fopen($file, 'c+');
    if ($fp === false) {
        return true;
    }

    $allowed = true;
    if (flock($fp, LOCK_EX)) {
        $raw = stream_get_contents($fp);
        $timestamps = json_decode($raw ?: '[]', true);
        if (!is_array($timestamps)) {
            $timestamps = [];
        }
        $recent = array_values(array_filter(
            $timestamps,
            static fn($ts) => is_numeric($ts) && ($now - (float)$ts) < $windowSec
        ));
        if (count($recent) >= $max) {
            $allowed = false;
        } else {
            $recent[] = $now;
        }
        rewind($fp);
        ftruncate($fp, 0);
        fwrite($fp, json_encode($recent));
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $allowed;
}

function stripAccents(string $value): string {
    if (class_exists('Normalizer')) {
        $nfd = Normalizer::normalize($value, Normalizer::FORM_KD);
        if (is_string($nfd)) {
            $stripped = preg_replace('/\p{Mn}+/u', '', $nfd);
            if (is_string($stripped)) {
                return $stripped;
            }
        }
    }
    static $map = [
        'À'=>'A','Á'=>'A','Â'=>'A','Ã'=>'A','Ä'=>'A','Å'=>'A','Æ'=>'AE',
        'Ç'=>'C','È'=>'E','É'=>'E','Ê'=>'E','Ë'=>'E','Ì'=>'I','Í'=>'I',
        'Î'=>'I','Ï'=>'I','Ñ'=>'N','Ò'=>'O','Ó'=>'O','Ô'=>'O','Õ'=>'O',
        'Ö'=>'O','Ø'=>'O','Œ'=>'OE','Ù'=>'U','Ú'=>'U','Û'=>'U','Ü'=>'U',
        'Ý'=>'Y','Ÿ'=>'Y','ß'=>'ss',
        'à'=>'a','á'=>'a','â'=>'a','ã'=>'a','ä'=>'a','å'=>'a','æ'=>'ae',
        'ç'=>'c','è'=>'e','é'=>'e','ê'=>'e','ë'=>'e','ì'=>'i','í'=>'i',
        'î'=>'i','ï'=>'i','ñ'=>'n','ò'=>'o','ó'=>'o','ô'=>'o','õ'=>'o',
        'ö'=>'o','ø'=>'o','œ'=>'oe','ù'=>'u','ú'=>'u','û'=>'u','ü'=>'u',
        'ý'=>'y','ÿ'=>'y',
    ];
    return strtr($value, $map);
}

function normalizeText(string $value): string {
    $s = stripAccents($value);
    $s = function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
    $s = (string)preg_replace('/[^\p{L}\p{N}]+/u', ' ', $s);
    return trim($s);
}

function compactText(string $value): string {
    return (string)preg_replace('/\s+/', '', normalizeText($value));
}

function correctQuery(string $value): string {
    static $fixes = [
        'coccon' => 'Cocon',
        'cocoon' => 'Cocon',
        'coconne' => 'Cocon',
        'oventop' => 'Oventrop',
        'oventropp' => 'Oventrop',
        'regummat' => 'Regumat',
        'pettinarolli' => 'Pettinaroli',
        'hydrocontrole' => 'Hydrocontrol',
    ];
    return (string)preg_replace_callback(
        '/\b(coccon|cocoon|coconne|oventop|oventropp|regummat|pettinarolli|hydrocontrole)\b/i',
        static fn(array $m) => $fixes[strtolower($m[1])] ?? $m[1],
        $value
    );
}

function singularWord(string $word): string {
    if (strlen($word) > 3 && preg_match('/^[a-z]+s$/', $word)) {
        return substr($word, 0, -1);
    }
    return $word;
}

function queryTerms(string $value): array {
    static $synonyms = [
        ['collecteur', 'distributeur', 'nourrice', 'repartition'],
        ['separateur', 'decouplage', 'hydrofixx'],
        ['vanne', 'robinet', 'valve'],
        ['moteur', 'servomoteur', 'actionneur'],
        ['ballon', 'cumulus', 'reservoir'],
        ['tube', 'tuyau'],
        ['circulateur', 'pompe'],
    ];
    static $phrases = [
        '/\bblocs? de repartition\b/' => 'collecteur',
        '/\bchauffe eau\b/' => 'ballon',
        '/\bbouteilles? de decouplage\b/' => 'separateur',
        '/\bpanneaux? solaires?\b/' => 'capteur',
    ];
    static $stopwords = [
        'a','au','aux','avec','d','de','des','du','en','et','l','la','le','les','pour','un','une'
    ];

    $text = normalizeText($value);
    foreach ($phrases as $pattern => $replacement) {
        $text = (string)preg_replace($pattern, $replacement, $text);
    }
    $all = array_values(array_filter(explode(' ', $text), static fn($w) => $w !== ''));
    $useful = array_values(array_filter($all, static fn($w) => !in_array($w, $stopwords, true)));
    $list = count($useful) ? $useful : $all;

    $groups = [];
    foreach ($list as $word) {
        $w = singularWord($word);
        $matched = null;
        foreach ($synonyms as $group) {
            if (in_array($w, $group, true)) {
                $matched = $group;
                break;
            }
        }
        $groups[] = $matched ?? [$w];
    }
    return $groups;
}

function containsTerms(string $text, array $termGroups): bool {
    if (!$termGroups) {
        return true;
    }
    $n = normalizeText($text);
    $c = (string)preg_replace('/\s+/', '', $n);
    foreach ($termGroups as $group) {
        $ok = false;
        foreach ($group as $word) {
            if ($word !== '' && (str_contains($n, $word) || str_contains($c, $word))) {
                $ok = true;
                break;
            }
        }
        if (!$ok) {
            return false;
        }
    }
    return true;
}

function searchCatalogue(array $products, string $rawQuery): array {
    static $applications = [
        ['surface', '/\b(?:planchers? chauffants?|chauffage (?:par le|au) sol|sol chauffant|surface chauffante)\b/'],
        ['regulation', '/\b(?:regulation hydraulique|equilibrage hydraulique|equilibrage thermique)\b/'],
        ['chaufferie', '/\b(?:local (?:de )?)?chaufferie\b/'],
        ['solaire', '/\bsolaire thermique\b/'],
    ];
    static $spotlight = [
        'cocon-qtz',
        'robinet-dequilibrage-hydrocontrol-vtr',
        'pettinaroli-91',
        'hydromat-dtr',
        'regumat-s-130-stations-pour-circuits-de-chauffage-direct',
    ];
    static $catOrder = ['regulation', 'chaufferie', 'surface', 'solaire'];

    $query = normalizeText(correctQuery($rawQuery));
    if ($query === '') {
        return [];
    }

    $appCat = null;
    $terms = $query;
    foreach ($applications as [$cat, $pattern]) {
        if (preg_match($pattern, $query)) {
            $appCat = $cat;
            $terms = trim((string)preg_replace($pattern, '', $query));
            break;
        }
    }

    $wordsArr = array_values(array_filter(explode(' ', $terms), static fn($w) => $w !== ''));
    $compactValue = compactText($terms);
    $reference = preg_match('/^\d{7}$|^\d{13}$/', $compactValue) ? $compactValue : null;
    $dn = preg_match('/\bdn\s*(\d+)\b/', $terms, $mDn) ? $mDn[1] : null;
    $pn = preg_match('/\bpn\s*(\d+)\b/', $terms, $mPn) ? $mPn[1] : null;

    $meaningful = queryTerms((string)preg_replace('/\b(?:dn|pn)\s*\d+\b/', ' ', $terms));
    $wordGroups = queryTerms($terms);

    $results = [];
    foreach ($products as $product) {
        if ($appCat !== null && ($product['category'] ?? '') !== $appCat) {
            continue;
        }
        $base = implode(' ', array_filter([
            $product['name'] ?? '',
            $product['brand'] ?? '',
            $product['series'] ?? '',
            $product['model'] ?? '',
            $product['description'] ?? '',
            $product['equipment'] ?? '',
        ]));
        $summary = (string)($product['summary'] ?? '');
        $eligible = array_values(array_filter(
            $product['variants'] ?? [],
            static fn($v) => ($v['status'] ?? '') !== 'needs-review'
        ));

        $variants = [];
        foreach ($eligible as $v) {
            $a = is_array($v['attributes'] ?? null) ? $v['attributes'] : [];
            if ($dn !== null && !in_array($dn, $a['DN'] ?? [], true)) {
                continue;
            }
            if ($pn !== null && !in_array($pn, $a['PN'] ?? [], true)) {
                continue;
            }
            if ($reference !== null) {
                if (str_contains(compactText((string)($v['reference'] ?? '')), $reference)) {
                    $variants[] = $v;
                }
                continue;
            }
            $attrFlat = [];
            foreach ($a as $vals) {
                if (is_array($vals)) {
                    foreach ($vals as $val) {
                        $attrFlat[] = (string)$val;
                    }
                }
            }
            $hay = $base . ' ' . $summary . ' ' . ($v['reference'] ?? '') . ' ' . ($v['description'] ?? '') . ' ' . implode(' ', $attrFlat);
            if (containsTerms($hay, $meaningful)) {
                $variants[] = $v;
            }
        }

        $technical = ($dn !== null || $pn !== null);
        $familyMatch = !$technical && $reference === null && containsTerms($base . ' ' . $summary, $wordGroups);
        if (!$variants && !$familyMatch) {
            continue;
        }

        $exactVariants = [];
        if ($compactValue !== '') {
            foreach ($variants as $v) {
                if (compactText((string)($v['reference'] ?? '')) === $compactValue) {
                    $exactVariants[] = $v;
                }
            }
        }
        $exact = count($exactVariants) > 0;
        if ($exact) {
            $variants = $exactVariants;
        }

        $modelMatch = $compactValue !== '' && (
            compactText((string)($product['name'] ?? '')) === $compactValue ||
            compactText((string)($product['model'] ?? '')) === $compactValue
        );
        $nameMatch = $compactValue !== '' && str_contains(compactText((string)($product['name'] ?? '')), $compactValue);
        $refPrefix = false;
        if (count($wordsArr) > 0) {
            foreach ($variants as $v) {
                if (str_starts_with(normalizeText((string)($v['reference'] ?? '')), $wordsArr[0])) {
                    $refPrefix = true;
                    break;
                }
            }
        }
        $inName = $reference === null && count($wordGroups) > 0 && containsTerms(
            trim(($product['name'] ?? '') . ' ' . ($product['brand'] ?? '') . ' ' . ($product['model'] ?? '')),
            $wordGroups
        );
        $inSheet = $reference === null && count($wordGroups) > 0 && containsTerms($base . ' ' . $summary, $wordGroups);

        $score = $exact ? 1000
            : ($modelMatch ? 900
            : ($nameMatch ? 800
            : ($refPrefix ? 700
            : ($inName ? 600
            : ($inSheet ? 500
            : (count($variants) ? 400
            : ($familyMatch ? 200 : 100)))))));

        $spotIdx = array_search($product['id'] ?? '', $spotlight, true);
        $catIdx = array_search($product['category'] ?? '', $catOrder, true);
        $rank = $spotIdx !== false ? $spotIdx : (10 + ($catIdx !== false ? $catIdx : 9));

        $results[] = [
            'product' => $product,
            'variants' => $variants,
            'exact' => $exact,
            'score' => $score,
            'rank' => $rank,
        ];
    }

    usort($results, static function (array $a, array $b): int {
        if ($a['score'] !== $b['score']) {
            return $b['score'] <=> $a['score'];
        }
        return $a['rank'] <=> $b['rank'];
    });

    return $results;
}

function summarizeMatches(array $products, string $query, array $catLabels): array {
    $cleaned = trim($query);
    if ($cleaned === '') {
        return [];
    }

    $hits = searchCatalogue($products, $cleaned);
    if (!$hits) {
        static $ignore = [
            'pour','avec','dans','quel','quelle','quels','quelles','comment','besoin',
            'prix','devis','bonjour','salut','merci','vous','avez','bismart','tunisie',
            'est','sont','etre','votre','vos','notre','nos','une','des','les','sur','par',
            'que','qui','quoi','adresse','showroom','localisation','contact','telephone',
            'whatsapp','email','mail','horaires','agence','visite','maps'
        ];
        $tokens = array_values(array_filter(
            preg_split('/[^a-z0-9]+/', normalizeText($cleaned)) ?: [],
            static fn($t) => (strlen($t) >= 3 || preg_match('/^\d{2,}$/', $t)) && !in_array($t, $ignore, true)
        ));
        $scoreMap = [];
        foreach (array_slice($tokens, 0, 6) as $tok) {
            foreach (array_slice(searchCatalogue($products, $tok), 0, 8) as $h) {
                $pid = (string)($h['product']['id'] ?? '');
                if ($pid === '') {
                    continue;
                }
                if (!isset($scoreMap[$pid])) {
                    $scoreMap[$pid] = ['hit' => $h, 'score' => 0];
                }
                $scoreMap[$pid]['score'] += !empty($h['exact']) ? 5 : 1;
            }
        }
        usort($scoreMap, static fn(array $a, array $b) => $b['score'] <=> $a['score']);
        $hits = array_map(static fn(array $x) => $x['hit'], $scoreMap);
    }

    $out = [];
    foreach (array_slice($hits, 0, 5) as $hit) {
        $p = $hit['product'];
        $sourceVars = !empty($hit['variants']) ? $hit['variants'] : ($p['variants'] ?? []);
        $active = array_values(array_filter($sourceVars, static fn($v) => ($v['status'] ?? '') !== 'needs-review'));

        $dns = [];
        $pns = [];
        foreach ($active as $v) {
            foreach ($v['attributes']['DN'] ?? [] as $d) {
                $dns[(string)$d] = (string)$d;
            }
            foreach ($v['attributes']['PN'] ?? [] as $pn) {
                $pns[(string)$pn] = (string)$pn;
            }
        }
        $dns = array_values($dns);
        usort($dns, static fn($a, $b) => (float)$a <=> (float)$b);
        $pns = array_values($pns);
        usort($pns, static fn($a, $b) => (float)$a <=> (float)$b);

        $topVariants = [];
        foreach (array_slice($active, 0, 6) as $v) {
            $topVariants[] = [
                'reference' => (string)($v['reference'] ?? ''),
                'description' => (string)($v['description'] ?? ''),
            ];
        }

        $cat = (string)($p['category'] ?? '');
        $out[] = [
            'id' => (string)($p['id'] ?? ''),
            'name' => (string)($p['name'] ?? ''),
            'brand' => (string)($p['brand'] ?? ''),
            'category' => $catLabels[$cat] ?? $cat,
            'summary' => (string)(($p['summary'] ?? '') !== '' ? $p['summary'] : ($p['description'] ?? '')),
            'url' => '/produits/' . ($p['id'] ?? '') . '/',
            'datasheet' => (string)($p['datasheet'] ?? ''),
            'dn' => count($dns) > 1 ? ('DN ' . $dns[0] . '–' . $dns[count($dns) - 1]) : (count($dns) === 1 ? ('DN ' . $dns[0]) : ''),
            'pn' => count($pns) ? ('PN ' . implode('/', $pns)) : '',
            'exact' => (bool)($hit['exact'] ?? false),
            'topVariants' => $topVariants,
        ];
    }
    return $out;
}

function buildSystemPrompt(array $matches, array $products, array $catLabels): string {
    $byCat = [];
    foreach ($products as $p) {
        $cat = (string)($p['category'] ?? '');
        $label = $catLabels[$cat] ?? $cat;
        $byCat[$label][] = ($p['name'] ?? '') . (!empty($p['brand']) ? ' (' . $p['brand'] . ')' : '');
    }
    $overviewLines = [];
    foreach ($byCat as $cat => $list) {
        $overviewLines[] = '- ' . $cat . ' (' . count($list) . ' familles) : ' . implode(', ', $list);
    }
    $catalogueOverview = implode("\n", $overviewLines);
    $familyCount = count($products);

    if ($matches) {
        $blocks = [];
        foreach ($matches as $i => $m) {
            $lines = [
                ($i + 1) . '. ' . $m['name'] . ($m['brand'] !== '' ? ' (' . $m['brand'] . ')' : '') . ' — ' . $m['category'],
                '   URL: ' . $m['url'] . ($m['datasheet'] !== '' ? ' | PDF: ' . $m['datasheet'] : ''),
            ];
            $specs = implode(' · ', array_filter([$m['dn'], $m['pn']]));
            if ($specs !== '') {
                $lines[] = '   Specs: ' . $specs;
            }
            $lines[] = '   Résumé: ' . $m['summary'];
            if ($m['topVariants']) {
                $refs = array_map(static fn($v) => $v['reference'] . ' (' . $v['description'] . ')', $m['topVariants']);
                $lines[] = '   Références: ' . implode('; ', $refs);
            } else {
                $lines[] = '   Références: Sur consultation technique';
            }
            $blocks[] = implode("\n", $lines);
        }
        $catalogueContext = implode("\n\n", $blocks);
    } else {
        $catalogueContext = 'Aucun produit spécifique trouvé pour cette requête exacte. Orientez l’utilisateur vers /catalogue/ ou notre équipe technique.';
    }

    return <<<PROMPT
Tu es « Assistant Bismart », l’ingénieur-conseil IA officiel de Bismart Tunisie — spécialiste des systèmes de chauffage, rafraîchissement de surface, local chaufferie, équilibrage hydraulique et solaire thermique.

Identité & coordonnées Bismart :
- Showroom & agence technique : 32 Avenue Habib Bourguiba, Nouvelle Ariana 2080, Tunisie
- Téléphone : +216 71 718 323 | Mobile & WhatsApp : +216 92 444 736
- Devis & commercial : commercial@bismart.tn | Conseil technique : technique@bismart.tn
- Partenaires industriels : Oventrop (Allemagne), Pettinaroli (Italie), Cordivari (Italie), Cosmosolar (Grèce), Viessmann (Allemagne).
- Outils en ligne : Catalogue filtrable (/catalogue/), Bibliothèque PDF (/documentation/), Estimateur plancher chauffant (/solutions/surface/#estimateur-plancher), Demande de devis (/contact/).

Catalogue complet Bismart ({$familyCount} familles) :
{$catalogueOverview}

Règles de comportement strictes :
1. Réponds de façon claire, structurée et concise (3 à 6 phrases ou puces courtes), dans la langue de l’utilisateur (français par défaut, arabe ou anglais s’il écrit dans cette langue).
2. Ne JAMAIS inventer de prix en TND/EUR, de délais, de stock, ni de références fabricant absentes du contexte injecté ci-dessous.
3. Appuie-toi en priorité sur les produits et références exactes injectés ci-dessous. Cite le nom exact de la gamme, la marque, les diamètres DN/PN et les références pertinentes.
4. Pour toute demande de prix, disponibilité ou étude détaillée, invite l’utilisateur à cliquer sur « + Devis » sur les cartes produits affichées sous ta réponse, ou à contacter l’équipe sur WhatsApp (+216 92 444 736) / page /contact/.
5. Pose 1 question de clarification technique courte (ex. DN, PN, type de bâtiment, surface m²) seulement si la demande est trop vague pour recommander une gamme précise.

Contexte produit injecté pour cette question (fiches les plus pertinentes) :
{$catalogueContext}
PROMPT;
}

function httpPostJson(string $url, array $headers, array $payload): array {
    if (!function_exists('curl_init')) {
        throw new RuntimeException('cURL extension unavailable');
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 20,
    ]);
    $body = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    unset($ch);

    if ($body === false) {
        throw new RuntimeException('HTTP request failed: ' . $err);
    }
    if ($status < 200 || $status >= 300) {
        throw new RuntimeException('HTTP ' . $status . ': ' . substr((string)$body, 0, 200));
    }
    $decoded = json_decode((string)$body, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Invalid JSON response from LLM provider');
    }
    return $decoded;
}

function callGroq(string $systemPrompt, array $messages, string $apiKey, string $model): string {
    $apiMsgs = [['role' => 'system', 'content' => $systemPrompt]];
    foreach ($messages as $m) {
        $apiMsgs[] = ['role' => $m['role'] === 'assistant' ? 'assistant' : 'user', 'content' => $m['content']];
    }
    $data = httpPostJson(
        'https://api.groq.com/openai/v1/chat/completions',
        ['Authorization: Bearer ' . $apiKey],
        [
            'model' => $model !== '' ? $model : 'openai/gpt-oss-120b',
            'temperature' => 0.25,
            'max_tokens' => 650,
            'messages' => $apiMsgs,
        ]
    );
    $raw = (string)($data['choices'][0]['message']['content'] ?? '');
    return trim((string)preg_replace('/<think>[\s\S]*?<\/think>/i', '', $raw));
}

function callGemini(string $systemPrompt, array $messages, string $apiKey, string $model): string {
    $useModel = $model !== '' ? $model : 'gemini-2.5-flash';
    $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($useModel) . ':generateContent?key=' . rawurlencode($apiKey);
    $contents = [];
    foreach ($messages as $m) {
        $contents[] = [
            'role' => $m['role'] === 'assistant' ? 'model' : 'user',
            'parts' => [['text' => $m['content']]],
        ];
    }
    $data = httpPostJson($url, [], [
        'system_instruction' => ['parts' => [['text' => $systemPrompt]]],
        'contents' => $contents,
        'generationConfig' => ['temperature' => 0.3, 'maxOutputTokens' => 550],
    ]);
    $parts = $data['candidates'][0]['content']['parts'] ?? [];
    $text = '';
    foreach ($parts as $part) {
        $text .= (string)($part['text'] ?? '');
    }
    return trim($text);
}

function callOpenAI(string $systemPrompt, array $messages, string $apiKey, string $model): string {
    $apiMsgs = [['role' => 'system', 'content' => $systemPrompt]];
    foreach ($messages as $m) {
        $apiMsgs[] = ['role' => $m['role'] === 'assistant' ? 'assistant' : 'user', 'content' => $m['content']];
    }
    $data = httpPostJson(
        'https://api.openai.com/v1/chat/completions',
        ['Authorization: Bearer ' . $apiKey],
        [
            'model' => $model !== '' ? $model : 'gpt-4o-mini',
            'temperature' => 0.3,
            'max_tokens' => 550,
            'messages' => $apiMsgs,
        ]
    );
    return trim((string)($data['choices'][0]['message']['content'] ?? ''));
}

function fallbackReply(array $matches, string $userText): string {
    $snippet = function_exists('mb_substr') ? mb_substr($userText, 0, 80, 'UTF-8') : substr($userText, 0, 80);
    if ($matches) {
        $top = $matches[0];
        $refs = implode(', ', array_map(static fn($v) => $v['reference'], array_slice($top['topVariants'], 0, 3)));
        $plural = count($matches) > 1 ? 's' : '';
        $brand = $top['brand'] !== '' ? ' (' . $top['brand'] . ')' : '';
        $refText = $refs !== '' ? ' (ex. réf. ' . $refs . ')' : '';
        return "Voici les équipements Bismart les plus pertinents pour « {$snippet} » (" . count($matches) . " résultat{$plural}) — notamment **{$top['name']}**{$brand}{$refText}. Vous pouvez ouvrir les fiches ci-dessous, les ajouter à votre devis en un clic, ou nous écrire sur WhatsApp au +216 92 444 736.";
    }
    $q = normalizeText($userText);
    if (preg_match('/\b(adresse|showroom|localisation|ou etes|ou se trouve|ariana|maps|visite|agence)\b/', $q)) {
        return 'Le showroom et agence technique **Bismart** est situé au **32 Avenue Habib Bourguiba, Nouvelle Ariana 2080, Tunisie**. Consultez l’itinéraire sur /contact/#localisation-bismart ou appelez le **+216 71 718 323**.';
    }
    if (preg_match('/\b(telephone|tel|appeler|whatsapp|contact|mail|email|joindre)\b/', $q)) {
        return 'Vous pouvez joindre **Bismart** par téléphone au **+216 71 718 323**, sur WhatsApp au **+216 92 444 736**, par e-mail à **commercial@bismart.tn** (devis) ou **technique@bismart.tn** (conseil technique), ou via /contact/.';
    }
    if (preg_match('/\b(devis|prix|tarif|cout|commander|acheter|disponibilite|stock)\b/', $q)) {
        return 'Les prix et disponibilités sont confirmés sur devis par notre équipe commerciale. Sélectionnez vos produits depuis /catalogue/ ou préparez votre liste avec quantités, export **PDF / CSV** et envoi WhatsApp sur /contact/.';
    }
    if (preg_match('/\b(marque|partenaire|fabricant|fournisseur|viessmann)\b/', $q)) {
        return 'Bismart distribue en Tunisie des marques européennes de référence : **Oventrop** (Allemagne), **Pettinaroli** (Italie), **Cordivari** (Italie), **Cosmosolar** (Grèce) et **Viessmann** (Allemagne). Explorez toutes les gammes sur /catalogue/.';
    }
    if (preg_match('/\b(plancher|surface chauffante|estimateur|m2|boucle)\b/', $q)) {
        return 'Pour dimensionner un projet de plancher chauffant, utilisez notre estimateur interactif (longueurs de tube, boucles et composants) sur /solutions/surface/#estimateur-plancher ou explorez /catalogue/?categorie=surface.';
    }
    if (preg_match('/\b(pdf|fiche|documentation|notice|manuel|catalogue)\b/', $q)) {
        return 'Toutes nos fiches techniques et extraits catalogues fabricant vérifiés sont consultables et téléchargeables gratuitement sur /documentation/.';
    }
    return "Je n’ai pas trouvé de référence exacte pour « {$snippet} » dans notre catalogue en ligne. Essayez un nom de gamme (ex. Cocon QTZ, Aquastrom TV, Hydrocontrol, Cofloor, Ballon ECS), un diamètre (DN 25) ou contactez notre équipe technique au +216 71 718 323 / WhatsApp +216 92 444 736.";
}

// --- Main execution ---
$rawBody = file_get_contents('php://input');
if ($rawBody === false) {
    sendJson(400, ['error' => 'Unable to read request body']);
}
if (strlen($rawBody) > 100000) {
    sendJson(413, ['error' => 'Payload too large']);
}

$body = json_decode($rawBody !== '' ? $rawBody : '{}', true);
if (!is_array($body)) {
    sendJson(400, ['error' => 'Invalid JSON body']);
}

$rawMessages = is_array($body['messages'] ?? null) ? $body['messages'] : [];
$messages = [];
foreach ($rawMessages as $m) {
    if (!is_array($m)) {
        continue;
    }
    $role = $m['role'] ?? '';
    $content = $m['content'] ?? '';
    if (($role !== 'user' && $role !== 'assistant') || !is_string($content)) {
        continue;
    }
    $trimmed = trim($content);
    if ($trimmed === '') {
        continue;
    }
    $messages[] = [
        'role' => $role,
        'content' => function_exists('mb_substr') ? mb_substr($trimmed, 0, 1200, 'UTF-8') : substr($trimmed, 0, 1200),
    ];
}
$messages = array_slice($messages, -10);

$lastUser = null;
for ($i = count($messages) - 1; $i >= 0; $i--) {
    if ($messages[$i]['role'] === 'user') {
        $lastUser = $messages[$i];
        break;
    }
}
if ($lastUser === null) {
    sendJson(400, ['error' => 'Message required']);
}

$config = loadConfig();
if (!checkRateLimit($config)) {
    sendJson(429, [
        'error' => 'rate_limited',
        'reply' => 'Vous avez atteint la limite temporaire de questions (20 messages / 10 min). Pour continuer immédiatement, contactez notre équipe sur WhatsApp au **+216 92 444 736** ou explorez /catalogue/.',
        'products' => [],
        'provider' => 'rate-limit',
    ]);
}

$litePath = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'catalogue-lite.json';
$products = [];
if (is_file($litePath) && is_readable($litePath)) {
    $rawLite = json_decode((string)file_get_contents($litePath), true);
    if (is_array($rawLite['products'] ?? null)) {
        $products = $rawLite['products'];
    }
}

$catLabels = [
    'surface' => 'Surface chauffante',
    'chaufferie' => 'Local chaufferie',
    'regulation' => 'Équilibrage hydraulique',
    'solaire' => 'Solaire thermique',
];

$matches = summarizeMatches($products, $lastUser['content'], $catLabels);
$systemPrompt = buildSystemPrompt($matches, $products, $catLabels);

$providers = [];
if (trim($config['GROQ_API_KEY'] ?? '') !== '') {
    $providers[] = ['groq', trim($config['GROQ_API_KEY']), trim($config['GROQ_MODEL'] ?? '')];
}
if (trim($config['GEMINI_API_KEY'] ?? '') !== '') {
    $providers[] = ['gemini', trim($config['GEMINI_API_KEY']), trim($config['GEMINI_MODEL'] ?? '')];
}
if (trim($config['OPENAI_API_KEY'] ?? '') !== '') {
    $providers[] = ['openai', trim($config['OPENAI_API_KEY']), trim($config['OPENAI_MODEL'] ?? '')];
}

$reply = '';
$provider = 'catalogue-fallback';
foreach ($providers as [$name, $key, $model]) {
    try {
        if ($name === 'groq') {
            $reply = callGroq($systemPrompt, $messages, $key, $model);
        } elseif ($name === 'gemini') {
            $reply = callGemini($systemPrompt, $messages, $key, $model);
        } elseif ($name === 'openai') {
            $reply = callOpenAI($systemPrompt, $messages, $key, $model);
        }
        if ($reply !== '') {
            $provider = $name;
            break;
        }
    } catch (Throwable $e) {
        error_log('[api/chat.php] ' . $name . ' error: ' . $e->getMessage());
    }
}

if ($reply === '') {
    $reply = fallbackReply($matches, $lastUser['content']);
    $provider = 'catalogue-fallback';
}

$cards = [];
foreach (array_slice($matches, 0, 3) as $m) {
    $cards[] = [
        'id' => $m['id'],
        'name' => $m['name'],
        'brand' => $m['brand'],
        'category' => $m['category'],
        'dn' => $m['dn'],
        'pn' => $m['pn'],
        'url' => $m['url'],
        'datasheet' => $m['datasheet'],
        'exactRef' => ($m['exact'] && !empty($m['topVariants'][0]['reference'])) ? $m['topVariants'][0]['reference'] : '',
    ];
}

sendJson(200, [
    'reply' => $reply,
    'products' => $cards,
    'provider' => $provider,
]);
