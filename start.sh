#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "HATA: Python 3 bulunamadı. Pardus'ta: sudo apt install python3"
  exit 1
fi
echo "BOS telefon QR sunucusu başlatılıyor..."
echo "Bilgisayar: http://127.0.0.1:8765/index.html"
echo "Telefon ve bilgisayar aynı Wi-Fi ağında olmalı."
exec python3 server.py
