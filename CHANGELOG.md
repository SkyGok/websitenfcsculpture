# Değişiklik günlüğü

Siteyle ilgili her değişiklik buraya yazılır: tarih, kim, ne, neden, nerede (commit/PR).
En yeni kayıt en üstte. Saatler Türkiye saati (UTC+3).

## 2026-12-20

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
