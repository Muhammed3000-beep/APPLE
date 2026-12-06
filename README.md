# BOS Web Desktop 1.0

Bu sürüm Python masaüstü arayüzünün HTML/CSS/JavaScript ile hazırlanmış web uygulaması karşılığıdır. Bağımsız bir işletim sistemi veya Linux kernel'i değildir; tarayıcı içinde çalışan bir masaüstü deneyimidir.

## Çalıştırma (Pardus)

1. ZIP dosyasını çıkar.
2. Terminalde BOS-Web klasörüne gir.
3. Şunu çalıştır:

```bash
python3 -m http.server 8000
```

4. Tarayıcıda `http://localhost:8000` adresini aç.

Python burada yalnızca statik HTML dosyalarını sunar; uygulamanın kendisi HTML, CSS ve JavaScript'tir. Kamera erişimi için `file://` yerine `localhost` veya HTTPS kullan.

## QR ile giriş

- İlk giriş anahtarı `config.json` içindeki `qrPayload` alanında bulunur.
- QR görseli `qr-key.png` dosyasıdır. Bu görseli başka ekranda açıp BOS kameraya okut.
- Tarayıcı yerel `BarcodeDetector` desteğine sahipse onu kullanır; desteklemiyorsa QR çözümlemek için internet üzerinden jsQR kütüphanesini yükler.
- jsQR kütüphanesi yüklenemezse QR taraması o tarayıcıda çalışmayabilir. Chrome/Edge veya BarcodeDetector destekleyen güncel bir tarayıcı kullan.
- `config.json` ve `qr-key.png` birlikte tutulmalıdır. QR bir erişim anahtarıdır; paylaşma.

## Özellikler

- Full-screen BOS masaüstü / kilit ekranı
- Kamera ile QR okutma
- Ana sayfa ve uygulama başlatıcısı
- Dosya seçme / klasör içeriğini listeleme (tarayıcı izinleriyle sınırlı)
- Web adresi ve arama açma
- Yerel notlar ve TXT dışa aktarma
- JSON veri dışa aktarma
- Hesap makinesi
- Tarayıcı / ekran / ağ durumu bilgileri
- Açık/koyu tema, oturum kilitleme
- PWA manifest dosyası

## Tarayıcı sınırları

Web sayfası tüm diske doğrudan erişemez, işletim sisteminin terminalini açamaz, bilgisayarı kapatamaz/yeniden başlatamaz ve gerçek Linux kullanıcı oturumunu kilitleyemez. Dosyalar için kullanıcının seçtiği dosyalara erişir; terminal ve güç işlevleri bu yüzden gerçek sistem komutu çalıştırmaz.
