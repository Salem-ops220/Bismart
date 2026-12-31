#!/usr/bin/env python3
"""
Automated, zero-downtime OVHcloud FTP/FTPS deployer for Bismart Tunisie.

What it does:
  1. Prompts interactively (masked) for your OVH FTP password (never saved or printed).
  2. Checks /.ovhconfig on OVH (PHP version) and uploads .bismart.env above www/.
  3. Uploads all files from ovh-upload/ into www_new/ (3 parallel connections, auto-retry, resume).
  4. Only if 100% of files succeed (0 failures):
       - Backs up live www/ -> www_wordpress_backup/ (or timestamped backup if already backed up)
       - Renames www_new/ -> www/ (2-second cutover)
  5. Verifies https://www.bismart.tn, redirects, 404, /api/chat (Groq), and dotfile protection.

Usage:
  python scripts/deploy-ovh-ftp.py          # Full zero-downtime deploy (staging + swap)
  python scripts/deploy-ovh-ftp.py --quick  # Fast re-deploy (~20s): updates HTML/JS/CSS/PHP/JSON in www/
  python scripts/deploy-ovh-ftp.py --rollback
  python scripts/deploy-ovh-ftp.py --dry-run
"""

from __future__ import annotations

import argparse
import concurrent.futures
import ftplib
import getpass
import io
import json
import os
import posixpath
import ssl
import sys
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

HOST = "ftp.cluster027.hosting.ovh.net"
USER = "bismarf"
PORT = 21
WORKERS = 3
MAX_RETRIES = 4
STAGING_DIR = "www_new"
LIVE_DIR = "www"
BACKUP_DIR = "www_wordpress_backup"
SITE_URL = "https://www.bismart.tn"

ROOT_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = ROOT_DIR / "ovh-upload"
ENV_FILE = ROOT_DIR / ".bismart.env"


class ReusingFTP_TLS(ftplib.FTP_TLS):
    """FTP_TLS subclass that reuses the control TLS session on data channels."""

    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(
                conn,
                server_hostname=self.host,
                session=self.sock.session,
            )
        return conn, size


def connect_ftp(host: str, user: str, password: str, use_tls: bool | None = None):
    """Connect to OVH FTP, preferring FTPS if supported and falling back cleanly to FTP."""
    errors = []
    modes = [True, False] if use_tls is None else [use_tls]
    for tls in modes:
        try:
            if tls:
                ctx = ssl.create_default_context()
                ftp = ReusingFTP_TLS(context=ctx, timeout=45)
                ftp.connect(host, PORT, timeout=30)
                ftp.auth()
                ftp.login(user, password)
                ftp.prot_p()
                ftp.set_pasv(True)
                ftp.voidcmd("TYPE I")
                # Quick probe to make sure TLS data channel works on this cluster
                ftp.nlst()
                return ftp, True
            else:
                ftp = ftplib.FTP(timeout=45)
                ftp.connect(host, PORT, timeout=30)
                ftp.login(user, password)
                ftp.set_pasv(True)
                ftp.voidcmd("TYPE I")
                return ftp, False
        except ftplib.error_perm as exc:
            code = str(exc)[:3]
            if code == "530":
                raise RuntimeError("Identifiant ou mot de passe FTP incorrect (530 Login incorrect).") from exc
            errors.append(f"{'FTPS' if tls else 'FTP'}: {exc}")
            try:
                ftp.close()
            except Exception:
                pass
        except Exception as exc:
            errors.append(f"{'FTPS' if tls else 'FTP'}: {exc}")
            try:
                ftp.close()
            except Exception:
                pass
    raise RuntimeError("Impossible de se connecter au serveur FTP OVH (" + " | ".join(errors) + ")")


QUICK_EXTS = {".html", ".js", ".mjs", ".css", ".php", ".json", ".bin", ".xml", ".txt", ".webmanifest"}
QUICK_NAMES = {".htaccess"}


def is_quick_file(rel: str) -> bool:
    name = posixpath.basename(rel)
    if name in QUICK_NAMES:
        return True
    _, ext = posixpath.splitext(name.lower())
    return ext in QUICK_EXTS


def list_local_files(upload_dir: Path, quick: bool = False):
    dirs = set()
    files = []
    for dirpath, dirnames, filenames in os.walk(upload_dir):
        rel_dir = Path(dirpath).relative_to(upload_dir)
        for name in filenames:
            full = Path(dirpath) / name
            rel = full.relative_to(upload_dir).as_posix()
            if quick and not is_quick_file(rel):
                continue
            if str(rel_dir) != ".":
                dirs.add(rel_dir.as_posix())
            files.append((full, rel, full.stat().st_size))
    sorted_dirs = sorted(dirs, key=lambda d: (d.count("/"), d))
    files.sort(key=lambda item: item[1])
    return sorted_dirs, files


def rpath(home: str, *parts: str) -> str:
    base = home.rstrip("/")
    joined = "/".join(p.strip("/") for p in parts if p.strip("/"))
    return f"{base}/{joined}" if joined else (base or "/")


def ensure_remote_dir(ftp: ftplib.FTP, home: str, rel_dir: str):
    parts = [p for p in rel_dir.strip("/").split("/") if p]
    cur = home.rstrip("/")
    for part in parts:
        cur = f"{cur}/{part}"
        try:
            ftp.mkd(cur)
        except ftplib.error_perm as exc:
            msg = str(exc)
            if not (msg.startswith("550") or "exists" in msg.lower()):
                raise


def read_remote_text(ftp: ftplib.FTP, remote_path: str) -> str | None:
    buf = io.BytesIO()
    try:
        ftp.retrbinary(f"RETR {remote_path}", buf.write)
        return buf.getvalue().decode("utf-8", errors="replace")
    except Exception:
        return None


def remote_entries(ftp: ftplib.FTP, path: str = "/") -> set[str]:
    try:
        items = ftp.nlst(path)
        return {posixpath.basename(i.rstrip("/")) for i in items}
    except Exception:
        return set()


def upload_one_file(ftp: ftplib.FTP, local_path: Path, remote_path: str, expected_size: int, force: bool = False) -> str:
    if not force:
        try:
            remote_size = ftp.size(remote_path)
            if remote_size is not None and int(remote_size) == expected_size:
                return "skipped"
        except Exception:
            pass
    with local_path.open("rb") as fh:
        ftp.storbinary(f"STOR {remote_path}", fh, blocksize=65536)
    return "uploaded"


def run_live_checks():
    print("\n=== 5. Vérification du site en ligne ===")
    opener = urllib.request.build_opener(urllib.request.HTTPErrorProcessor)

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None

    no_redir = urllib.request.build_opener(NoRedirect)

    checks = [
        ("Homepage HTTPS (Équilibrage hydraulique)", f"{SITE_URL}/", 200, "équilibrage hydraulique"),
        ("Catalogue", f"{SITE_URL}/catalogue/", 200, "catalogue"),
        ("Produit AV 9 (WebP)", f"{SITE_URL}/produits/av-9-robinets-thermostatiques/", 200, "av9-manufacturer.webp"),
        ("Image AV 9 WebP", f"{SITE_URL}/assets/imported/av9-manufacturer.webp", 200, None),
        ("Page Contact", f"{SITE_URL}/contact/", 200, "quote-success"),
        ("Page 404 personnalisée", f"{SITE_URL}/page-inexistante-verif", 404, "Bismart"),
    ]

    all_ok = True
    for label, url, want_status, needle in checks:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "BismartDeployCheck/1.0"})
            try:
                with opener.open(req, timeout=20) as resp:
                    status = resp.status
                    body = resp.read()
            except urllib.error.HTTPError as err:
                status = err.code
                body = err.read()
            ok = status == want_status
            if ok and needle:
                ok = needle.lower() in body.decode("utf-8", errors="ignore").lower()
            mark = "OK  " if ok else "FAIL"
            if not ok:
                all_ok = False
            print(f"  [{mark}] {label}: HTTP {status}")
        except Exception as exc:
            all_ok = False
            print(f"  [FAIL] {label}: {exc}")

    # Redirect checks
    for label, url, want_loc in [
        ("Redirect http://bismart.tn -> https://www.bismart.tn", "http://bismart.tn/", "https://www.bismart.tn/"),
        ("Redirect legacy WordPress /cocon-qtz/", f"{SITE_URL}/cocon-qtz/", "/produits/cocon-qtz/"),
    ]:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "BismartDeployCheck/1.0"})
            try:
                with no_redir.open(req, timeout=20) as resp:
                    status = resp.status
                    loc = resp.headers.get("Location", "")
            except urllib.error.HTTPError as err:
                status = err.code
                loc = err.headers.get("Location", "")
            ok = status in (301, 302, 308) and want_loc in loc
            if not ok:
                all_ok = False
            print(f"  [{'OK  ' if ok else 'FAIL'}] {label}: HTTP {status} -> {loc}")
        except Exception as exc:
            all_ok = False
            print(f"  [FAIL] {label}: {exc}")

    # Security checks: dotfiles must never be readable
    for secret_path in ["/.htaccess", "/.bismart.env"]:
        url = f"{SITE_URL}{secret_path}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "BismartDeployCheck/1.0"})
            try:
                with opener.open(req, timeout=15) as resp:
                    status = resp.status
            except urllib.error.HTTPError as err:
                status = err.code
            ok = status in (403, 404)
            if not ok:
                all_ok = False
            print(f"  [{'OK  ' if ok else 'FAIL'}] Protection {secret_path}: HTTP {status}")
        except Exception as exc:
            print(f"  [WARN] Protection {secret_path}: {exc}")

    # Live /api/chat check
    try:
        payload = json.dumps({"messages": [{"role": "user", "content": "Vanne d'equilibrage DN25"}]}).encode("utf-8")
        req = urllib.request.Request(
            f"{SITE_URL}/api/chat",
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Origin": SITE_URL,
                "User-Agent": "BismartDeployCheck/1.0",
            },
        )
        with opener.open(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            provider = data.get("provider", "?")
            cards = len(data.get("cards") or [])
            ok = resp.status == 200 and bool(data.get("reply"))
            if not ok:
                all_ok = False
            print(f"  [{'OK  ' if ok else 'FAIL'}] API Assistant IA (/api/chat): HTTP {resp.status}, provider={provider}, cards={cards}")
    except Exception as exc:
        all_ok = False
        print(f"  [FAIL] API Assistant IA (/api/chat): {exc}")

    # Live /api/quote check (honeypot-filled probe so no email is sent and nothing is logged)
    try:
        payload = json.dumps({"name": "Probe", "email": "probe@bismart.tn", "message": "probe", "website": "https://bot.invalid"}).encode("utf-8")
        req = urllib.request.Request(
            f"{SITE_URL}/api/quote",
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Origin": SITE_URL,
                "User-Agent": "BismartDeployCheck/1.0",
            },
        )
        with opener.open(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            ok = resp.status == 200 and data.get("ok") is True
            if not ok:
                all_ok = False
            print(f"  [{'OK  ' if ok else 'FAIL'}] API Devis (/api/quote): HTTP {resp.status}, ok={data.get('ok')}")
    except Exception as exc:
        all_ok = False
        print(f"  [FAIL] API Devis (/api/quote): {exc}")

    return all_ok


def do_rollback(ftp: ftplib.FTP, home: str):
    entries = remote_entries(ftp, home or "/")
    if BACKUP_DIR not in entries:
        raise RuntimeError(f"Aucune sauvegarde '{BACKUP_DIR}' trouvée à la racine FTP ({home or '/'}).")
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    if LIVE_DIR in entries:
        old_target = f"www_rolled_back_{ts}"
        print(f"  Renommage {rpath(home, LIVE_DIR)} -> {rpath(home, old_target)}")
        ftp.rename(rpath(home, LIVE_DIR), rpath(home, old_target))
    print(f"  Restauration {rpath(home, BACKUP_DIR)} -> {rpath(home, LIVE_DIR)}")
    ftp.rename(rpath(home, BACKUP_DIR), rpath(home, LIVE_DIR))
    print("\nRollback terminé ! L'ancien site WordPress est restauré.")


def main():
    parser = argparse.ArgumentParser(description="Déploiement OVHcloud FTP/FTPS pour Bismart Tunisie")
    parser.add_argument("--dry-run", action="store_true", help="Vérifie les fichiers locaux sans se connecter à OVH")
    parser.add_argument("--quick", action="store_true", help="Mise à jour rapide (~20s) des fichiers HTML/JS/CSS/PHP/JSON directement dans www/")
    parser.add_argument("--rollback", action="store_true", help="Restaure www_wordpress_backup vers www")
    parser.add_argument("--skip-swap", action="store_true", help="Téléverse dans www_new sans basculer www")
    parser.add_argument("--workers", type=int, default=WORKERS, help="Connexions FTP parallèles (défaut: 3)")
    args = parser.parse_args()

    if not UPLOAD_DIR.is_dir():
        sys.exit(f"Erreur : dossier {UPLOAD_DIR} introuvable. Lancez d'abord `npm run package:ovh`.")
    if not (UPLOAD_DIR / ".htaccess").is_file() or not (UPLOAD_DIR / "index.html").is_file():
        sys.exit(f"Erreur : {UPLOAD_DIR} est incomplet (.htaccess ou index.html manquant).")

    dirs, files = list_local_files(UPLOAD_DIR, quick=args.quick)
    total_bytes = sum(size for _, _, size in files)
    target_dir = LIVE_DIR if args.quick else STAGING_DIR
    print("============================================================")
    print(f"  Déploiement Bismart Tunisie -> OVHcloud ({'RAPIDE' if args.quick else 'COMPLET'})")
    print("============================================================")
    print(f"  Serveur  : {HOST} (utilisateur: {USER})")
    print(f"  Dossier  : {UPLOAD_DIR} -> /{target_dir}/")
    print(f"  Contenu  : {len(files)} fichiers ({total_bytes / (1024 * 1024):.2f} Mo), {len(dirs)} sous-dossiers")
    print(f"  Clé IA   : {ENV_FILE} ({'présente' if ENV_FILE.is_file() else 'ABSENTE !'})")

    if args.dry_run:
        print("\n[DRY-RUN] Vérification locale OK. Prêt pour le déploiement réel.")
        return

    password = getpass.getpass(f"\nMot de passe FTP OVH pour '{USER}' (masqué) : ")
    if not password:
        sys.exit("Annulé : mot de passe vide.")

    print("\n=== 1. Connexion à OVHcloud ===")
    ftp, used_tls = connect_ftp(HOST, USER, password)
    home = ftp.pwd().rstrip("/")
    print(f"  Connecté en {'FTPS (chiffré TLS)' if used_tls else 'FTP standard (port 21)'} (racine: {home or '/'}).")

    if args.rollback:
        try:
            do_rollback(ftp, home)
        finally:
            try:
                ftp.quit()
            except Exception:
                pass
        return

    entries = remote_entries(ftp, home or "/")
    print(f"  Contenu racine OVH : {', '.join(sorted(entries)[:15])}")

    ovhcfg = read_remote_text(ftp, rpath(home, ".ovhconfig"))
    if ovhcfg:
        php_ver = ""
        env_mode = ""
        for line in ovhcfg.splitlines():
            s = line.strip()
            if s.startswith("app.engine.version="):
                php_ver = s.split("=", 1)[1].strip()
            elif s.startswith("environment="):
                env_mode = s.split("=", 1)[1].strip()
        print(f"  .ovhconfig : PHP {php_ver or '?'} · environment={env_mode or '?'}")
        if php_ver and not php_ver.startswith("8."):
            print(f"  [ATTENTION] PHP {php_ver} détecté ! Passez en PHP 8.2/8.3/8.4 dans OVHcloud Manager pour /api/chat et /api/quote.")
    else:
        print("  .ovhconfig : non lu (vérifiez PHP 8.x dans OVHcloud Manager).")

    print("\n=== 2. Envoi de la clé IA (.bismart.env hors de www/) ===")
    if ENV_FILE.is_file():
        env_remote = rpath(home, ".bismart.env")
        with ENV_FILE.open("rb") as fh:
            ftp.storbinary(f"STOR {env_remote}", fh)
        try:
            ftp.sendcmd(f"SITE CHMOD 600 {env_remote}")
            print(f"  {env_remote} envoyé (permissions 600).")
        except Exception:
            print(f"  {env_remote} envoyé (au-dessus de www/).")
    else:
        print("  [ATTENTION] .bismart.env absent localement ; l'assistant fonctionnera en mode secours catalogue.")

    print(f"\n=== 3. Envoi dans {rpath(home, target_dir)}/ ({'mise à jour rapide' if args.quick else 'site actuel en ligne sans coupure'}) ===")
    ensure_remote_dir(ftp, home, target_dir)
    for d in dirs:
        ensure_remote_dir(ftp, home, f"{target_dir}/{d}")
    print(f"  {len(dirs)} dossiers prêts dans {rpath(home, target_dir)}/.")
    try:
        ftp.quit()
    except Exception:
        pass

    start_time = time.time()
    lock = threading.Lock()
    done_count = 0
    uploaded_count = 0
    skipped_count = 0
    done_bytes = 0
    failures: list[tuple[str, str]] = []

    worker_count = max(1, min(args.workers, 4))
    chunks = [files[i::worker_count] for i in range(worker_count)]

    def worker(idx: int, items: list[tuple[Path, str, int]]):
        nonlocal done_count, uploaded_count, skipped_count, done_bytes
        conn = None
        try:
            conn, _ = connect_ftp(HOST, USER, password, use_tls=used_tls)
            for local_path, rel, size in items:
                remote_path = rpath(home, target_dir, rel)
                ok = False
                last_err = ""
                for attempt in range(1, MAX_RETRIES + 1):
                    try:
                        status = upload_one_file(conn, local_path, remote_path, size, force=args.quick)
                        ok = True
                        with lock:
                            done_count += 1
                            done_bytes += size
                            if status == "uploaded":
                                uploaded_count += 1
                            else:
                                skipped_count += 1
                            if done_count % 25 == 0 or done_count == len(files):
                                pct = (done_bytes / total_bytes * 100) if total_bytes else 100.0
                                elapsed = max(1.0, time.time() - start_time)
                                speed = done_bytes / (1024 * 1024) / elapsed
                                print(
                                    f"  Progression : {done_count}/{len(files)} fichiers "
                                    f"({done_bytes / (1024 * 1024):.1f}/{total_bytes / (1024 * 1024):.1f} Mo · {pct:.1f}% · {speed:.2f} Mo/s)"
                                )
                        break
                    except Exception as exc:
                        last_err = str(exc)
                        try:
                            conn.close()
                        except Exception:
                            pass
                        time.sleep(min(2 * attempt, 6))
                        try:
                            conn, _ = connect_ftp(HOST, USER, password, use_tls=used_tls)
                        except Exception as re_exc:
                            last_err = f"{last_err} / reconnect: {re_exc}"
                if not ok:
                    with lock:
                        failures.append((rel, last_err))
        finally:
            if conn is not None:
                try:
                    conn.quit()
                except Exception:
                    try:
                        conn.close()
                    except Exception:
                        pass

    with concurrent.futures.ThreadPoolExecutor(max_workers=worker_count) as pool:
        futs = [pool.submit(worker, i, chunk) for i, chunk in enumerate(chunks) if chunk]
        for fut in futs:
            fut.result()

    elapsed = time.time() - start_time
    print(f"  Transfert terminé en {elapsed:.1f}s : {uploaded_count} envoyés, {skipped_count} déjà présents, {len(failures)} échecs.")

    if failures:
        print("\n[ERREUR] Certains fichiers ont échoué ; le dossier live 'www/' N'A PAS été modifié :")
        for rel, err in failures[:15]:
            print(f"  - {rel}: {err}")
        print("\nRelancez simplement la même commande : les fichiers déjà envoyés seront ignorés automatiquement.")
        sys.exit(1)

    if args.skip_swap and not args.quick:
        print(f"\n[--skip-swap] Tout est prêt dans /{STAGING_DIR}/. Aucun changement sur /{LIVE_DIR}/.")
        return

    if not args.quick:
        print("\n=== 4. Sauvegarde de l'ancien site et mise en ligne (2 secondes) ===")
        ftp, _ = connect_ftp(HOST, USER, password, use_tls=used_tls)
        try:
            entries = remote_entries(ftp, home or "/")
            if LIVE_DIR in entries:
                backup_name = BACKUP_DIR if BACKUP_DIR not in entries else f"www_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
                print(f"  Sauvegarde : {rpath(home, LIVE_DIR)} -> {rpath(home, backup_name)}")
                ftp.rename(rpath(home, LIVE_DIR), rpath(home, backup_name))
            print(f"  Mise en ligne : {rpath(home, STAGING_DIR)} -> {rpath(home, LIVE_DIR)}")
            ftp.rename(rpath(home, STAGING_DIR), rpath(home, LIVE_DIR))
            print("  Bascule effectuée avec succès !")
        finally:
            try:
                ftp.quit()
            except Exception:
                pass

    time.sleep(2)
    all_ok = run_live_checks()
    print("\n============================================================")
    if all_ok:
        print("  DÉPLOIEMENT RÉUSSI ! https://www.bismart.tn est en ligne.")
    else:
        print("  DÉPLOIEMENT TERMINÉ avec des alertes ci-dessus à vérifier.")
    print("  Rollback instantané si besoin : python scripts/deploy-ovh-ftp.py --rollback")
    print("============================================================")


if __name__ == "__main__":
    main()
