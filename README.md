# Kasa — Kişisel Finans ve Bütçe Yönetimi

Tarayıcınızda çalışan, sunucu gerektirmeyen, gizlilik odaklı Türkçe kişisel finans ve bütçe takip uygulaması.

## Özellikler

- **Genel Bakış:** Toplam net bakiye, aylık gelir/gider, tasarruf oranı, son 6 ay karşılaştırma grafiği, kategori dağılım grafiği ve bütçe özeti.
- **İşlemler:** Gelir, gider ve hesaplar arası transfer ekleme/düzenleme/silme, arama, çoklu filtreleme, sıralama, **Geri Al (Undo)** bildirimi ve Excel uyumlu **CSV** dışa aktarma.
- **Bütçeler:** Kategori bazlı aylık harcama limitleri ve eşik uyarıları (%80 uyarı, %100+ aşım).
- **Hesaplar ve Hedefler:** Banka hesabı, nakit, kredi kartı ve yatırım hesaplarını yönetme; birikim hedefleri oluşturup katkı ekleme.
- **Raporlar:** 12 aylık gelir/gider grafiği, net nakit akışı trendi, aylık döküm tablosu ve yazdırılabilir / PDF görünümü.
- **Gizlilik ve Yedekleme:** Tüm veriler yalnızca tarayıcınızda (`localStorage`) tutulur. Tek tıkla JSON yedeği alma/geri yükleme, gizlilik modu (tutarları maskeleme), para birimi (`₺`, `$`, `€`) ve açık/koyu tema desteği.

## Klavye Kısayolları

- `N`: Yeni işlem ekle
- `Esc`: Açık pencereyi kapat

## Yerel Çalıştırma

Uygulama sıfır derleme adımı gerektirir. Doğrudan `index.html` dosyasını açabilir veya basit bir yerel sunucu ile çalıştırabilirsiniz:

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini ziyaret edin.

## GitHub Pages ile Yayınlama

Depodaki `.github/workflows/deploy.yml` dosyası `main` dalına her gönderimde siteyi otomatik olarak GitHub Pages üzerinde yayınlar.
Depo ayarlarından **Settings → Pages → Source: GitHub Actions** seçeneğini aktif etmeniz yeterlidir.
