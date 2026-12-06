# BOS 1.2 — Kişisel Masaüstü Projesi

BOS bilgisayar ekranında tek kullanımlık bir QR bağlantısı gösterir. Telefonla okutunca **index2.html** onay sayfası açılır. Telefonda **Girişi onayla** düğmesine basıldığında bilgisayar otomatik olarak **index1.html** masaüstüne geçer.

## Resmî BOS web sitesi

Projenin tanıtım sitesi `website/` klasöründe bulunur ve GitHub Pages üzerinden yayınlanacak şekilde yapılandırılmıştır. Site; BOS'un kimliğini, arayüz önizlemesini, özelliklerini, QR giriş akışını ve kurulum bağlantılarını içerir.

- `website/index.html` — resmî BOS ana sayfası
- `website/styles.css` — site tasarımı ve animasyonlar
- `website/site.js` — mobil menü, görünürlük animasyonları ve kopyalama etkileşimi
- `website/assets/bos.svg` — BOS site logosu
- `website/404.html` — bulunamayan sayfa
- `.github/workflows/pages.yml` — GitHub Pages yayın iş akışı

GitHub Pages deposu için Pages kaynağının **GitHub Actions** olarak seçilmiş olması gerekir. Yayın tamamlandığında adres `https://muhammed3000-beep.github.io/APPLE/` biçiminde olur.

## Masaüstü uygulaması

## Sayfa düzeni
- `index.html` — bilgisayarın QR kilit ekranı
- `index1.html` — BOS masaüstü / ana sayfa (ikonlu, animasyonlu arayüz)
- `index2.html` — telefonun açtığı giriş onay sayfası (mobil uyumlu tasarım)
- `app.js`, `styles.css`, `config.json` — masaüstü arayüzü ve ayarları
- `lock.js` — bilgisayarda QR oluşturma ve onay bekleme
- `qrcode.min.js` — QR kod üretim kütüphanesi (APPLE deposunda yerel; CDN gerekmez)
- `QRCODE-LICENSE.txt` — QR kütüphanesi MIT lisansı
- `server.py` — bilgisayar ile telefon arasında yerel ağ bağlantısı
- `start.sh` — BOS sunucusunu başlatır

## Pardus'ta başlatma
1. APPLE deposunu bilgisayarına indir veya klonla.
2. Bilgisayar ve telefon aynı Wi-Fi ağına bağlansın.
3. Terminalde APPLE klasörüne girip çalıştır:

```bash
chmod +x start.sh
./start.sh
```

4. **Önemli:** Eski `python3 -m http.server` komutunu veya GitHub Pages adresini kullanma. Bunlar API çalıştırmaz. Bilgisayarda `./start.sh` ile başlayan BOS sunucusunu kullan ve `http://127.0.0.1:8765/index.html` adresini aç. Kilit ekranı önce `/api/health` kontrolü yapar.
5. Telefon kamerasıyla ekrandaki QR kodu okut. Telefonun tarayıcısında `index2.html` açılır.
6. Telefonda **Girişi onayla** düğmesine bas.
7. Bilgisayar otomatik olarak `index1.html` masaüstüne geçer.

## Önemli
- Telefon ve bilgisayar aynı yerel Wi-Fi ağında olmalı. Misafir ağlarında cihazlar arası bağlantı engelli olabilir.
- QR kodu 150 saniye geçerlidir ve her istekte yenilenir. Yeni QR oluşturulduğunda eski istek iptal edilir.
- Python sunucusu telefon ile bilgisayar arasında yerel ağ onayı için gereklidir. GitHub Pages statik dosyaları tek başına bu yerel bağlantıyı sağlayamaz.
- Bu prototip BOS web masaüstü oturumunu korur; Linux oturumunu veya diski kilitlemez.
- QR bağlantısı yerel ağda HTTP ile açılır. Yalnızca güvendiğin Wi-Fi ağında kullan.
- QR üretim kütüphanesi artık GitHub deposundaki `qrcode.min.js` dosyasından yüklenir; QR oluşturmak için harici CDN bağlantısı gerekmez.
