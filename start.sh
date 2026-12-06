#!/bin/sh
set -eu
cd "$(dirname "$0")"
echo "BOS hazır: tarayıcıda http://localhost:8000 adresini aç."
exec python3 -m http.server 8000
