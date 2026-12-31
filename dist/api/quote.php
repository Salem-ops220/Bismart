<?php
declare(strict_types=1);
ini_set('display_errors', '0');

/**
 * Bismart Quote Submission — OVHcloud Apache/PHP 8.x endpoint.
 * Routed from POST /api/quote via .htaccess.
 *
 * Delivers quote requests directly to commercial@bismart.tn via OVH mail()
 * with honeypot spam check, Origin validation, per-IP rate limiting,
 * and an out-of-webroot backup log (../bismart-quotes.jsonl).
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
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed', 'message' => 'Méthode non autorisée.'], JSON_UNESCAPED_UNICODE);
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
    if (in_array($originHost, ['bismart.tn', 'www.bismart.tn', 'localhost', '127.0.0.1'], true)) {
        return true;
    }
    if (str_ends_with($originHost, '.bismart.tn') || str_ends_with($originHost, '.hosting.ovh.net')) {
        return true;
    }
    return false;
}

if (!isAllowedOrigin()) {
    sendJson(403, ['ok' => false, 'error' => 'forbidden', 'message' => 'Origine non autorisée.']);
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

    foreach (['QUOTE_TO_EMAIL', 'QUOTE_FROM_EMAIL', 'QUOTE_BCC_EMAIL', 'QUOTE_RATE_LIMIT_MAX', 'QUOTE_RATE_LIMIT_WINDOW_MS', 'QUOTE_DRY_RUN'] as $k) {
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
    $max = max(1, (int)($config['QUOTE_RATE_LIMIT_MAX'] ?? 5));
    $windowMs = max(1000, (int)($config['QUOTE_RATE_LIMIT_WINDOW_MS'] ?? 900000));
    $windowSec = $windowMs / 1000.0;
    $now = microtime(true);

    $ip = getClientIp();
    $dir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'bismart-quote-rl';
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

function cleanLine(mixed $value, int $maxLen): string {
    $s = trim((string)($value ?? ''));
    $s = (string)preg_replace('/[\r\n\t]+/', ' ', $s);
    $s = (string)preg_replace('/[\x00-\x1F\x7F]/', '', $s);
    return function_exists('mb_substr') ? mb_substr($s, 0, $maxLen, 'UTF-8') : substr($s, 0, $maxLen);
}

function cleanBlock(mixed $value, int $maxLen): string {
    $s = trim((string)($value ?? ''));
    $s = str_replace(["\r\n", "\r"], "\n", $s);
    $s = (string)preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $s);
    return function_exists('mb_substr') ? mb_substr($s, 0, $maxLen, 'UTF-8') : substr($s, 0, $maxLen);
}

// --- Parse & validate request ---
$rawBody = file_get_contents('php://input');
if ($rawBody === false) {
    sendJson(400, ['ok' => false, 'error' => 'bad_request', 'message' => 'Requête illisible.']);
}
if (strlen($rawBody) > 65536) {
    sendJson(413, ['ok' => false, 'error' => 'payload_too_large', 'message' => 'La demande est trop volumineuse.']);
}

$data = json_decode($rawBody !== '' ? $rawBody : '{}', true);
if (!is_array($data)) {
    sendJson(400, ['ok' => false, 'error' => 'invalid_json', 'message' => 'Format JSON invalide.']);
}

$refId = 'DEV-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));

// Honeypot trap (bots filling hidden website field get silent success)
$honeypot = trim((string)($data['website'] ?? ''));
if ($honeypot !== '') {
    sendJson(200, [
        'ok' => true,
        'reference' => $refId,
        'message' => 'Votre demande de devis a bien été transmise à notre équipe commerciale.',
    ]);
}

// Fast-bot timing guard (ignore if omitted; flag instant < 1s scripted submits)
if (isset($data['startedAt']) && is_numeric($data['startedAt'])) {
    $elapsedMs = (microtime(true) * 1000.0) - (float)$data['startedAt'];
    if ($elapsedMs >= 0 && $elapsedMs < 1000) {
        sendJson(200, [
            'ok' => true,
            'reference' => $refId,
            'message' => 'Votre demande de devis a bien été transmise à notre équipe commerciale.',
        ]);
    }
}

$config = loadConfig();
if (!checkRateLimit($config)) {
    sendJson(429, [
        'ok' => false,
        'error' => 'rate_limited',
        'message' => 'Vous avez envoyé plusieurs demandes récemment. Patientez quelques minutes ou écrivez-nous directement sur WhatsApp (+216 92 444 736).',
    ]);
}

$name = cleanLine($data['name'] ?? '', 120);
$company = cleanLine($data['company'] ?? '', 160);
$phone = cleanLine($data['phone'] ?? '', 40);
$email = cleanLine($data['email'] ?? '', 180);
$location = cleanLine($data['location'] ?? '', 120);
$profile = cleanLine($data['profile'] ?? '', 80);
$need = cleanLine($data['need'] ?? '', 80);
$needLabel = cleanLine($data['needLabel'] ?? $need, 120);
$message = cleanBlock($data['message'] ?? '', 5000);

$rawItems = is_array($data['items'] ?? null) ? $data['items'] : [];
$items = [];
foreach (array_slice($rawItems, 0, 100) as $row) {
    if (!is_array($row)) {
        continue;
    }
    $itemName = cleanLine($row['name'] ?? '', 220);
    if ($itemName === '') {
        continue;
    }
    $qty = max(1, min(999, (int)($row['qty'] ?? 1)));
    $items[] = [
        'reference' => cleanLine($row['reference'] ?? '', 80),
        'name' => $itemName,
        'brand' => cleanLine($row['brand'] ?? '', 80),
        'qty' => $qty,
    ];
}

if (!$items && strlen($message) < 3) {
    sendJson(400, [
        'ok' => false,
        'error' => 'validation',
        'field' => 'message',
        'message' => 'Ajoutez au moins un produit ou décrivez votre besoin avant d’envoyer.',
    ]);
}

$phoneDigits = (string)preg_replace('/\D+/', '', $phone);
$validEmail = ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) !== false);
if ($email !== '' && !$validEmail) {
    sendJson(400, [
        'ok' => false,
        'error' => 'validation',
        'field' => 'email',
        'message' => 'L’adresse e-mail saisie semble invalide.',
    ]);
}
if (!$validEmail && strlen($phoneDigits) < 6) {
    sendJson(400, [
        'ok' => false,
        'error' => 'validation',
        'field' => 'phone',
        'message' => 'Indiquez votre numéro de téléphone/WhatsApp ou votre e-mail pour que notre équipe puisse vous répondre.',
    ]);
}

// Build clean plain-text email for commercial@bismart.tn
$lines = [
    'NOUVELLE DEMANDE DE DEVIS — SITE BISMART.TN',
    '==========================================',
    'Référence dossier : ' . $refId,
    'Date              : ' . date('d/m/Y H:i') . ' (heure serveur)',
    '',
    'COORDONNÉES DU DEMANDEUR',
    '------------------------',
];
if ($name !== '')     $lines[] = 'Nom               : ' . $name;
if ($profile !== '')  $lines[] = 'Profil            : ' . $profile;
if ($company !== '')  $lines[] = 'Entreprise        : ' . $company;
if ($phone !== '')    $lines[] = 'Téléphone/WA      : ' . $phone;
if ($email !== '')    $lines[] = 'E-mail            : ' . $email;
if ($location !== '') $lines[] = 'Ville             : ' . $location;
if ($needLabel !== '') $lines[] = 'Solution          : ' . $needLabel;

if ($items) {
    $totalQty = 0;
    $lines[] = '';
    $lines[] = 'PRODUITS SÉLECTIONNÉS (' . count($items) . ')';
    $lines[] = '------------------------';
    foreach ($items as $idx => $it) {
        $totalQty += $it['qty'];
        $brandTag = ($it['brand'] !== '' && $it['brand'] !== '—') ? ' [' . $it['brand'] . ']' : '';
        $lines[] = ($idx + 1) . '. ' . $it['name'] . $brandTag . ' × ' . $it['qty'];
    }
    $lines[] = 'Total unités : ' . $totalQty;
}

if ($message !== '') {
    $lines[] = '';
    $lines[] = 'DESCRIPTION DU PROJET';
    $lines[] = '---------------------';
    $lines[] = $message;
}

$lines[] = '';
$lines[] = '---';
$lines[] = 'Envoyé via https://www.bismart.tn/contact/ (IP : ' . getClientIp() . ')';

$bodyText = implode("\r\n", $lines);

$toEmail = cleanLine($config['QUOTE_TO_EMAIL'] ?? 'commercial@bismart.tn', 180);
$fromEmail = cleanLine($config['QUOTE_FROM_EMAIL'] ?? 'commercial@bismart.tn', 180);
$bccEmail = cleanLine($config['QUOTE_BCC_EMAIL'] ?? '', 180);

$subjectParts = ['[' . $refId . '] Demande de devis'];
if ($needLabel !== '') $subjectParts[] = $needLabel;
if ($company !== '') $subjectParts[] = $company;
elseif ($name !== '') $subjectParts[] = $name;
$subjectRaw = implode(' — ', $subjectParts);
$encodedSubject = '=?UTF-8?B?' . base64_encode($subjectRaw) . '?=';

$headerLines = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: Bismart Site Web <' . $fromEmail . '>',
    'X-Mailer: Bismart-Quote-PHP',
];
if ($validEmail) {
    $headerLines[] = 'Reply-To: ' . ($name !== '' ? ('=?UTF-8?B?' . base64_encode($name) . '?= <' . $email . '>') : $email);
}
if ($bccEmail !== '' && filter_var($bccEmail, FILTER_VALIDATE_EMAIL) !== false) {
    $headerLines[] = 'Bcc: ' . $bccEmail;
}
$headersStr = implode("\r\n", $headerLines);

// Backup record outside webroot (never blocks delivery if unwritable)
$parentDir = dirname(dirname(__DIR__));
$backupLog = $parentDir . DIRECTORY_SEPARATOR . 'bismart-quotes.jsonl';
$record = json_encode([
    'reference' => $refId,
    'timestamp' => gmdate('c'),
    'ip' => getClientIp(),
    'name' => $name,
    'company' => $company,
    'phone' => $phone,
    'email' => $email,
    'location' => $location,
    'profile' => $profile,
    'need' => $needLabel,
    'items' => $items,
    'message' => $message,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if (is_string($record)) {
    @file_put_contents($backupLog, $record . "\n", FILE_APPEND | LOCK_EX);
}

$dryRun = in_array(strtolower((string)($config['QUOTE_DRY_RUN'] ?? '')), ['1', 'true', 'yes'], true);
if ($dryRun) {
    sendJson(200, [
        'ok' => true,
        'reference' => $refId,
        'mode' => 'dry-run',
        'message' => "Demande {$refId} enregistrée (mode test).",
    ]);
}

$sent = @mail($toEmail, $encodedSubject, $bodyText, $headersStr, '-f ' . $fromEmail);
if (!$sent) {
    $sent = @mail($toEmail, $encodedSubject, $bodyText, $headersStr);
}

if (!$sent) {
    error_log('[api/quote.php] mail() failed for ' . $refId . ' to ' . $toEmail);
    sendJson(502, [
        'ok' => false,
        'error' => 'mail_failed',
        'reference' => $refId,
        'message' => 'L’envoi automatique n’a pas pu aboutir. Utilisez WhatsApp ou l’aperçu e-mail ci-dessous pour transmettre votre demande immédiatement.',
    ]);
}

sendJson(200, [
    'ok' => true,
    'reference' => $refId,
    'message' => "Votre demande ({$refId}) a bien été envoyée à {$toEmail}. Notre équipe vous répondra rapidement.",
]);
