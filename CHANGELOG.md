# Değişiklik günlüğü

Siteyle ilgili her değişiklik buraya yazılır: tarih, kim, ne, neden, nerede (commit/PR).
En yeni kayıt en üstte. Saatler Türkiye saati (UTC+3).

## 2026-12-25

### Yeni logo
- "Mor, kısalan" logosu: ismi taşıyan plaka, yüz profili ve küçülen yankı çizgileri. Üst menüde, alt bilgide, tarayıcı sekmesinde, telefon ana ekran simgesinde ve bağlantı paylaşım görselinde.
- Sekme simgesi ve telefon simgesi logonun yuvarlak hali (Arda). Sekmede tek yankı çizgisi var, ince çizgiler o boyda karışıyor.
- Logonun son dosyaları (SVG ve PNG) `logo/` klasöründe.
- Nerede: `public/logo.svg`, `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og.png`, `src/components/Logo.jsx`.

## 2026-12-24

### Mekân görünümü seçim yapınca kapanmıyor
- Hata: mekân görünümündeyken taban şekli seçilince ya da Yazı ve Bağlantı adımına geçilince sade görünüme dönüyordu, geri dönme düğmesi de kayboluyordu.
- Artık mekân görünümü ziyaretçi kapatana kadar açık kalıyor, düğme her adımda duruyor.

### Mekân görünümü ve düğmeler
- Tasarım sayfasındaki mekân görünümü: altı arka plan net, heykel tezgâhın üstünde gölgesi ve ortamın ışığıyla duruyor, en gerçekçi açıyla açılıyor, sonra döndürülebiliyor.
- Altı arka planın dolgu izleri temizlendi, küçük boyda da kırılma görünmüyor.
- Tasarım sayfasına "Ana sayfa" düğmesi eklendi.
- Ana sayfada "Bunu tasarla" ve "Kendi tasarımımı istiyorum" düğmeleri öne çıkarıldı, tasarım görselleri de tıklanabiliyor.
- Berber örnek yorumunun sonu değişti.

### Fotoğraflı kart gerçek müşteri yorumu oldu (Arda)
- Ne: Kafe sahibinin Arda'ya sözlü söyledikleri, izniyle toparlanıp fotoğraflı karta yazıldı. "Bize ilettiği yorum" diye geçer; 5 yıldız Arda'nın kararı. İsim ve tarih henüz yok. "Örnek" etiketi yalnızca diğer üç kartta.
- Nerede: `src/content.js` → `reviews`, `toldUs: true`.

### Yeni sürüm: tasarlayıcı, fiyatlar, sepet, yorumlar (Arda, PR #3)
- Ne: `/tasarla/` sayfasında 5 adımlı 3D tasarlayıcı, "Kendi tasarımımı istiyorum" seçeneği, "… TL'den başlayan" fiyatlar, tek WhatsApp mesajına dönüşen sepet, "Mekânınızda nasıl durur?" ve yorumlar bölümleri.
- Siparişler `src/tasarla/options.js` içindeki `WHATSAPP_NUMBER` numarasına gider.
- Kafedeki roket heykelin fotoğrafı gerçektir ve mekân sahibinin onayıyla kullanılır. Yanında yorum yoktur.
- Yorumlar örnektir: "Örnek" etiketi ve bölüm başındaki açıklama bunu söyler. Gerçek yorum gelince `src/content.js` → `reviews` içinde değiştirilir; etiketi de bağlantısı da olmayan yorum derlemeyi durdurur.

## 2026-12-23

### Hero açıklama metni değişti (Arda)
- Başlığın altındaki paragraf: "İşletmenizin konseptine özel, 3D yazıcıyla ürettiğimiz NFC heykeller. Kasada ya da masada dekor gibi durur; müşteriniz telefonunu dokundurunca Google yorum sayfanız, menünüz veya dilediğiniz sayfa açılır." Başlık aynı kaldı.

## 2026-12-20

### Hero: kaydırılabilir ürün vitrini, demo "Nasıl çalışır"a taşındı
- Ne: Sayfanın en üstünde, başlığın yanında 2 görselli kaydırılabilir vitrin (`HeroShowcase.jsx`): 1) telefonun heykele dokunduğu sahne, 2) 6 heykel + personel anahtarlıkları. Ok tuşları, noktalar, mobilde parmakla kaydırma. Otomatik geçiş yok. Köşe etiketi yok, altyazıda "Temsili görsel." notu var; metinleri `content.js` → `heroSlides`.
- "Telefonu dokundur" demosu silinmedi, "Nasıl çalışır?" bölümünün altına taşındı.
- Neden: Ziyaretçi ürünü ilk ekranda görsün (Arda'nın isteği).

### Tasarım görselleri: konsept çizimler yerine yapay zekâ görselleştirmeleri
- Ne: 6 tasarımın galeri görseli, Gemini ile üretilmiş ürün görselleştirmeleriyle değişti (`public/urunler/*.webp`, 800×800, toplam ~170 KB). Görsellerin köşesinde etiket yok (Arda'nın tercihi); bölüm açıklamasında "Görseller temsilidir." yazıyor.
- Eski çizimler silinmedi: `src/components/Sculpture.jsx` aynen duruyor (hero demosu hâlâ kullanıyor). Bir tasarımda `content.js` içindeki `photo` satırı silinirse çizim geri gelir.
- Neden: Sitede ürünün gerçeğe yakın hali görünsün. Görseller gerçek ürün fotoğrafı olmadığı için etiketle açıkça belirtildi.

### Otomatik yayın eklendi
- Ne: `.github/workflows/deploy.yml`. `main`'e gelen her commit derlenip `gh-pages` dalına yayınlanır. Elle `npm run deploy` artık gerekmez (yine de çalışır).
- Neden: Bugün yeni site yayınlandıktan sonra birkaç saat boyunca kaynak kodu `main`'de değildi. Otomatik yayınla canlı site ile kod ayrışamaz.

### Yeni sitenin kaynak kodu push edildi (20:51–20:53, Gökhan)
- Commit `9da1e55`, `73249e4`. `main`'den derlenen çıktı, canlıdaki `gh-pages` ile birebir aynı (Claude doğruladı).

### Site baştan yeniden yazıldı ve yayınlandı (15:37, Gökhan)
- `gh-pages` commit `632935e`. Türkçe meta veriler, OG görseli, robots.txt, sitemap.xml, JSON-LD, prerender, 404 sayfası. Stok görseller ve kanıtsız yorum/istatistikler kaldırıldı; 6 konsept tasarım ve "Telefonu dokundur" demosu eklendi. Ayrıntı: `notes/2026-12-20.txt`.

## Önceki yayınlar (ayrıntı bilinmiyor)
- 2026-11-01 — `gh-pages` `f458b35`
- 2026-08-06 — alan adı (CNAME) bağlandı
- 2026-07-31 → 08-06 — ilk sürüm (Vite + React şablonu)
