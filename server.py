#!/usr/bin/env python3
"""BOS local phone-approval bridge for the APPLE repository."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from http.cookies import SimpleCookie
import json, secrets, socket, time

ROOT = Path(__file__).resolve().parent
CONFIG = json.loads((ROOT / "config.json").read_text(encoding="utf-8"))
HOST = "0.0.0.0"
PORT = int(CONFIG.get("port", 8765))
TTL = int(CONFIG.get("session_ttl_seconds", 150))
SESSIONS = {}
BROWSER_SESSIONS = {}

def lan_ip():
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("192.0.2.1", 80))
        ip = sock.getsockname()[0]
        return ip if not ip.startswith("127.") else None
    except OSError:
        return None
    finally:
        sock.close()

class BOSHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        if self.path.startswith("/api/") or self.path.startswith("/index2.html?"):
            return
        super().log_message(fmt, *args)

    def browser_session(self):
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
            item = cookie.get("bos_session")
            value = item.value if item else ""
            return value if BROWSER_SESSIONS.get(value, 0) > time.time() else None
        except Exception:
            return None

    def send_json(self, status, payload, cookie_value=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if cookie_value:
            self.send_header("Set-Cookie", f"bos_session={cookie_value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/index1.html" and not self.browser_session():
            self.send_response(302)
            self.send_header("Location", "/index.html")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return
        if parsed.path == "/api/health":
            return self.send_json(200, {"ok": True, "app": "BOS", "version": CONFIG.get("version", "1.1.0")})
        if parsed.path == "/api/status":
            token = parse_qs(parsed.query).get("token", [""])[0]
            session = SESSIONS.get(token)
            if not session or session["expires"] < time.time():
                SESSIONS.pop(token, None)
                return self.send_json(200, {"state": "expired"})
            if session["approved"] and self.client_address[0] in ("127.0.0.1", "::1"):
                browser_key = session.get("browser_key")
                if not browser_key:
                    browser_key = secrets.token_urlsafe(32)
                    session["browser_key"] = browser_key
                    BROWSER_SESSIONS[browser_key] = time.time() + 3600
                return self.send_json(200, {"state": "approved"}, cookie_value=browser_key)
            return self.send_json(200, {"state": "approved" if session["approved"] else "pending"})
        if parsed.path.startswith("/api/"):
            return self.send_json(404, {"error": "not_found"})
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size > 4096:
                return self.send_json(413, {"error": "request_too_large"})
            payload = json.loads(self.rfile.read(size).decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            return self.send_json(400, {"error": "invalid_json"})

        if parsed.path == "/api/lock":
            SESSIONS.clear()
            BROWSER_SESSIONS.clear()
            return self.send_json(200, {"state": "locked"})

        if parsed.path == "/api/start":
            SESSIONS.clear()
            BROWSER_SESSIONS.clear()
            token = secrets.token_urlsafe(32)
            SESSIONS[token] = {"approved": False, "expires": time.time() + TTL}
            ip = lan_ip()
            if not ip:
                SESSIONS.clear()
                return self.send_json(503, {"error": "lan_ip_unavailable", "message": "Bilgisayarın yerel ağ IP adresi bulunamadı. Wi-Fi bağlantısını kontrol et."})
            return self.send_json(200, {"token": token, "phoneUrl": f"http://{ip}:{PORT}/index2.html?token={token}", "expiresIn": TTL})

        if parsed.path == "/api/approve":
            token = str(payload.get("token", ""))
            session = SESSIONS.get(token)
            if not session or session["expires"] < time.time():
                SESSIONS.pop(token, None)
                return self.send_json(410, {"error": "expired", "message": "QR bağlantısı geçersiz veya süresi dolmuş. Bilgisayardan yeni QR oluştur."})
            session["approved"] = True
            return self.send_json(200, {"state": "approved", "message": "BOS girişi onaylandı."})
        return self.send_json(404, {"error": "not_found"})

def main():
    server = ThreadingHTTPServer((HOST, PORT), BOSHandler)
    print("BOS 1.1 sunucusu hazır.")
    print(f"Bilgisayarda aç: http://127.0.0.1:{PORT}/index.html")
    print(f"Bilgisayarın yerel IP adresi: {lan_ip() or 'bulunamadı'}")
    print("Telefon ve bilgisayar aynı Wi-Fi ağına bağlı olmalı.")
    print("Durdurmak için Ctrl+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBOS sunucusu kapatılıyor...")
    finally:
        server.server_close()

if __name__ == "__main__":
    main()
