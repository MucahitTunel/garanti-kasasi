@AGENTS.md

# Garanti Kasası

Fişleri ve garanti sürelerini cihazda saklayan Expo uygulaması. Kendi backend'i ve Firebase'i **yok**; veri yalnızca cihazda (`expo-sqlite`). Tek dış servisler: RevenueCat (satın alma), AdMob (reklam), Expo EAS (build/OTA).

## Mimari

`src/app` → `src/features` → `src/shared`. Ok yönü tersine dönmez; ESLint bunu hata sayar.

- `src/app`: yalnızca route. Dosyalar özelliğin ekranını dışa aktarır, iş mantığı içermez.
- `src/features/<ad>`: kendi `screens/`, `components/`, `hooks/`, `data/`, `domain/` klasörleri. Yalnız gerekeni aç. Dışarıya tek kapı `index.ts`.
  - `domain/`: saf TypeScript. React, Expo ve SQLite içe aktarılmaz; her kural birim testlidir.
  - `data/`: SQLite, dosya sistemi, SDK çağrıları.
- `src/shared`: `ui`, `db`, `config`, `lib`. İş kuralı ve özellik bilgisi içermez.
- Özellikler birbirine yalnız `@/features/<ad>` ile bağlanır. Döngü oluşuyorsa ortak kısmı `shared`'a indir.
- Testler dosyanın yanında: `x.ts` + `x.test.ts`.

## Hangi skill, ne zaman

Expo işi varsa önce `expo:expo-overview`. Routing için `expo:expo-router` geçerlidir. Klasör yerleşiminde **bu dosya** `expo:expo-project-structure`'ın önündedir (o skill'deki kök `screens/`, `components/` klasörlerini açma).

| İş                           | Skill                                                        |
| ---------------------------- | ------------------------------------------------------------ |
| Yeni özellik                 | `new-feature` + `expo:expo-router`                           |
| Ekran, kontrol, animasyon    | `expo:expo-native-ui`, `expo:expo-ui`, `expo:expo-animation` |
| Tablo veya sütun değişikliği | `db-migration`                                               |
| Satın alma, paywall, reklam  | `monetization` + ilgili `revenuecat:*`                       |
| CI/CD YAML                   | `expo:eas-workflows`                                         |
| Yayın, OTA, geri alma        | `release` + `expo:eas-update`, `expo:eas-app-stores`         |
| SDK yükseltme                | `expo:expo-upgrade`                                          |
| Commit, PR, review düzeltme  | `commit`, `open-pr`, `fix-review`                            |

## Değişmez kurallar

- `main`, `test` ve `dev`'e doğrudan commit veya push yok. Akış: `feat/*` → PR → `dev` → PR → `test` → PR → `main`. `dev` ve `test`'e merge EAS'ı çalıştırmaz; preview elle başlatılır, `main` production üretir.
- Commit ve PR metinlerinde yapay zeka imzası yok (`Co-Authored-By`, `Generated with`, oturum linki). Hook ve CI reddeder; `--no-verify` kullanma.
- `ios/` ve `android/` üretilir; elle düzenlenmez.
- Paketleri `npx expo install` ile ekle. Native paket eklemek yeni build demektir; PR'da belirt.
- Fiş için veritabanına tam yol değil dosya adı yaz.
- Uygulama kilidi örtüsü native modalın altında kalır: `presentation: 'modal'` kullanma.
- Gizli anahtar (`sk_`, servis hesabı JSON) repoya veya `EXPO_PUBLIC_` değişkenine girmez.
- Arayüz metinleri Türkçe, kod adları İngilizce.
- Bitti demeden önce `npm run verify` geçmeli.
