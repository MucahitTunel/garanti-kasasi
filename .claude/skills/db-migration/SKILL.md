---
name: db-migration
description: expo-sqlite şemasını güvenle değiştirir. Tablo, sütun, indeks ekleme ya da veri dönüştürme gerektiğinde kullan.
---

# Migration

Kullanıcının verisi yalnız kendi telefonunda. Bozulan veritabanı kurtarılamaz.

1. `src/shared/db/migrations.ts` dizisinin **sonuna** yeni `version` ekle. Mevcut kaydı düzenleme, silme, sırasını değiştirme.
2. Geriye uyumlu yaz. OTA geri alınınca eski JS yeni şemayla çalışır:
   - Serbest: yeni tablo, yeni indeks, `NULL` kabul eden veya `DEFAULT` değerli sütun.
   - Yasak: `DROP`, `RENAME`, anlamı değişen sütun. Gerekirse önce yeni sütunu ekle, eskisini en az bir sürüm sonra bırak.
3. SQL içinde `BEGIN`/`COMMIT` ve `PRAGMA user_version` yazma; `migrate()` ikisini de yapar.
4. İlgili `Row` tipini ve repository eşlemesini güncelle.
5. `migrations.test.ts`'e eski sürümde veri oluşturup yeni sürüme taşıyan test ekle; veri kaybolmadığını doğrula.
6. PR'da "Veritabanı" satırını doldur.
