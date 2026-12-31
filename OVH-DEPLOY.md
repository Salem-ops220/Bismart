# Déploiement Bismart sur OVHcloud (`bismarf.cluster027.hosting.ovh.net`)

Ce guide prépare et déploie le site statique Bismart ainsi que son assistant IA PHP (`/api/chat`) sur l'hébergement mutualisé OVHcloud (**Apache + PHP 8.x**).

## 1. Générer le dossier prêt à téléverser

```powershell
npm run package:ovh
```

Cette commande :
- Compile le site pour `https://www.bismart.tn` avec l'indexation activée (`robots.txt` + `sitemap.xml`, en excluant `/404.html` et `/rapport-import/`).
- Génère un `.htaccess` compatible OVH (`X-Forwarded-Proto` HTTPS + redirection canonique `www.bismart.tn`, `ErrorDocument 404 /404.html`, réécritures `/api/chat` → `/api/chat.php` et `/api/quote` → `/api/quote.php`, redirections 301 WordPress, cache navigateur, compression gzip et en-têtes de sécurité).
- Exporte uniquement les fichiers utiles dans `ovh-upload/` (sans les vidéos archivées de `.vercelignore`, sans `_redirects`/`_headers`, et sans `/rapport-import/`).

## 2. Sauvegarder l'ancien site WordPress (obligatoire avant mise en ligne)

1. Dans l'espace client OVHcloud (**Web Cloud → Hébergements → `bismarf.cluster027.hosting.ovh.net`**) :
   - Exportez la base de données MySQL existante (**Bases de données → Sauvegardes / phpMyAdmin**).
2. En SFTP (FileZilla / WinSCP) :
   - Ne touchez **pas** aux e-mails ni aux enregistrements DNS MX (`commercial@bismart.tn` et `technique@bismart.tn` restent intacts).
   - Renommez le dossier `www/` existant en `www_wordpress_backup/` (ou testez d'abord dans un dossier `www_new/` lié à un sous-domaine de test via **Multisite**).

## 3. Téléverser les fichiers sur OVH

1. Créez un nouveau dossier `www/` vide sur le serveur SFTP OVH.
2. Téléversez tout le **contenu** de `ovh-upload/` dans `/home/bismarf/www/` — vérifiez que le fichier caché **`.htaccess`** est bien affiché et transféré par votre client SFTP.
3. Vérifiez dans OVHcloud (**Configuration** de l'hébergement) que **PHP 8.1 ou supérieur** est actif et que le certificat **SSL Let's Encrypt** est activé sur `bismart.tn` et `www.bismart.tn`.

## 4. Activer l'assistant IA en mode LLM (recommandé)

Sans clé API, `/api/chat` fonctionne déjà en mode recherche catalogue + FAQ intelligente. Pour activer les réponses IA (Groq, Gemini ou OpenAI), créez un fichier **en dehors de `www/`** (inaccessible depuis le web) :

- Emplacement SFTP : **`/home/bismarf/.bismart.env`** (juste au-dessus de `www/`)
- Contenu :

```env
GROQ_API_KEY=votre_cle_groq
# GROQ_MODEL=openai/gpt-oss-120b

# Optionnel : fournisseur de secours automatique si Groq est indisponible
# GEMINI_API_KEY=votre_cle_gemini
# GEMINI_MODEL=gemini-2.5-flash

# OPENAI_API_KEY=votre_cle_openai
# OPENAI_MODEL=gpt-4o-mini
```

Permissions recommandées sur `/home/bismarf/.bismart.env` : `600`.

## 5. Vérifications après mise en ligne

- `https://www.bismart.tn/` charge sans erreur console ni ressource 404.
- `http://bismart.tn/` et `https://bismart.tn/` redirigent en **301** vers `https://www.bismart.tn/`.
- Les anciennes URLs WordPress (ex. `/local-chaufferie/` → `/solutions/chaufferie/`, `/solaire-forcee/` → `/solutions/solaire/`, `/cocon-qtz/` → `/produits/cocon-qtz/`) renvoient bien un **301**.
- Une URL inexistante affiche votre page `404.html` personnalisée.
- L'assistant IA (`/assistant/` et bouton flottant) répond à une question (ex. `Cocon QTZ DN 25`).
- Soumettez `https://www.bismart.tn/sitemap.xml` dans Google Search Console.
