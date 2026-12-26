---
name: new-feature
description: Feature-based mimariye uygun yeni özellik ekler. Yeni ekran, akış veya src/features altında yeni klasör gerektiğinde kullan.
---

# Yeni özellik

Yeni ekran her zaman yeni özellik değildir: mevcut özelliğin verisini kullanıyorsa oraya ekle.

1. `feat/<ad>` dalını aç. Klasör adı kebab-case: `src/features/<ad>/`.
2. **domain** ile başla: tipler ve saf kurallar, yanında testi. Tarih ve saat parametre olarak gelir, içeride `new Date()` çağrılmaz.
3. **data**: SQLite sorguları repository dosyasında, birden çok adımı birleştiren iş `*-service.ts`'te. Şema değişiyorsa `db-migration`.
4. **hooks / components / screens**: ekran yükleniyor, boş ve hata durumlarını gösterir. Renk ve boşluk `@/shared/ui`'dan gelir.
5. `index.ts` yalnız dışarının ihtiyacını açar (genelde ekran bileşeni).
6. **route**: `src/app` altına ince dosya. Önce `expo:expo-router` skill'ini oku.

   ```tsx
   export { ExportScreen as default } from '@/features/export';
   ```

7. Özellik adını üç yere ekle: `eslint.config.js` içindeki `regex`, `commitlint.config.mjs` kapsamları, `docs/MIMARI.md` tablosu.
8. Kritik kullanıcı akışıysa `.maestro/` altına akış ekle.
9. `npm run verify`.

Başka özelliğin tablosunu doğrudan sorgulama; onun `index.ts`'inden bir fonksiyon iste.
