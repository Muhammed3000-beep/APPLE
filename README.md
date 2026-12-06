# BOS 1.1 — Telefonla QR Girişli Masaüstü

BOS artık bilgisayarda gösterilen QR kodu telefonla taratır: telefon bir onay bağlantısı açar, **Girişi onayla** düğmesine basılınca bilgisayardaki BOS masaüstü açılır.

## APPLE deposunda sayfalar
- `index.html` — bilgisayar QR kilit ekranı
- `phone.html` — telefondan açılan onay sayfası
- `index1.html` — BOS masaüstü ana sayfası (önceki masaüstü uygulamaları korunur)
- `app.js`, `styles.css`, `config.json` — masaüstü uygulaması ve ayarları
- `lock.js` — bilgisayar QR oluşturma ve onay bekleme
- `server.py` — bilgisayar/telefon arasında yerel ağ onay sunucusu

## Pardus'ta çalıştırma
1. APPLE deposunu bilgisayarına indir veya klonla.
2. Bilgisayar ve telefon aynı Wi-Fi ağına bağlansın.
3. Terminalde depo klasörüne girip çalıştır:

```bash
chmod +x start.sh
./start.sh
```

4. Bilgisayarda `http://127.0.0.1:8765/index.html` adresini aç.
5. Telefon kamerasıyla ekrandaki QR kodu okut.
6. Telefonda açılan BOS sayfasında **Girişi onayla** düğmesine bas.
7. Bilgisayar otomatik olarak `index1.html` masaüstüne geçer.

## Önemli
- Telefon ve bilgisayar aynı yerel Wi-Fi ağında olmalı. Misafir Wi-Fi ağlarında cihazlar arası bağlantı engellenebilir.
- QR kodu tek kullanımlık ve 150 saniye sürelidir. Yeni QR üretildiğinde önceki istek geçersiz olur.
- Telefon bağlantısı için Python sunucusu gerekir; GitHub Pages statik olduğu için tek başına telefondan bilgisayara yerel onay iletemez.
- Bu prototip BOS web arayüzünü korur; Linux oturumunu veya diski kilitlemez. Gerçek cihaz güvenliği için Linux ekran kilidi/disk şifrelemesi kullanılmalıdır.
- QR kod bağlantısı HTTP üzerinden yerel ağda taşınır; yalnızca güvendiğin ağda test et.
