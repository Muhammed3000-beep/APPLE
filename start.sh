#!/bin/sh
set -eu
cd "$(dirname "$0")"
echo "BOS QR kilit ekranı: http://127.0.0.1:8765/index.html"
exec python3 server.py
