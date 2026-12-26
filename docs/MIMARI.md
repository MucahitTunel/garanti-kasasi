# Mimari

## Klasörler

```
src/
├── app/                 Yalnız route (Expo Router)
│   ├── _layout.tsx      SQLite → Pro → kilit → Stack
│   ├── (tabs)/          Garantiler, Ayarlar
│   ├── warranty/        new, [id]
│   └── lab.tsx          Production'da kapalı
├── features/            Her özellik kendi içinde bütün
│   └── warranties/
│       ├── domain/      Saf kurallar + test
│       ├── data/        SQLite, dosya, service
│       ├── hooks/  components/  screens/
│       └── index.ts     Dışarıya tek kapı
└── shared/              ui, db, config, lib
```

`app → features → shared` yönü ve `index.ts` kuralı ESLint ile zorlanır.

| Özellik      | Sorumluluk                         | Bağlandığı özellikler     |
| ------------ | ---------------------------------- | ------------------------- |
| `warranties` | Kayıt, fiş fotoğrafı, süre hesabı  | reminders, purchases, ads |
| `reminders`  | 30, 7 ve 1 gün kala yerel bildirim | -                         |
| `purchases`  | RevenueCat, paywall, `usePro()`    | -                         |
| `ads`        | Rıza ve banner                     | purchases                 |
| `app-lock`   | Biyometri / PIN kilidi             | -                         |
| `settings`   | Ayarlar ve Lab ekranı              | ads, app-lock, purchases  |

## Kararlar

- **Tarih** `YYYY-MM-DD` metni olarak saklanır; saat dilimi gün kaydırmaz.
- **Fiş** uygulamanın belge klasöründe durur, veritabanında yalnız dosya adı vardır.
- **Migration** `PRAGMA user_version` ile, her biri tek işlemde. Testler gerçek SQLite'ta koşar.
- **Durum yönetimi** kütüphanesi yok. Kaynak SQLite; ekran odaklanınca okunur. Global durum yalnız Pro bilgisidir.
- **Veri yalnız cihazda**: uygulama silinirse kayıtlar da gider. Yedekleme, eklenecek ilk özellik adayı.

## Teknoloji

| İhtiyaç    | Paket                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| Çatı       | Expo SDK 58, React Native 0.88, TypeScript strict                                                      |
| Gezinme    | `expo-router` (native sekmeler, tipli route)                                                           |
| Veri       | `expo-sqlite`, `expo-file-system`, `expo-crypto`                                                       |
| Cihaz      | `expo-image-picker`, `expo-notifications`, `expo-local-authentication`, `expo-haptics`, `expo-sharing` |
| Satın alma | `react-native-purchases`, `react-native-purchases-ui`                                                  |
| Reklam     | `react-native-google-mobile-ads`                                                                       |
| OTA        | `expo-updates`, runtime `fingerprint`                                                                  |
| Test       | Jest, React Native Testing Library, Maestro                                                            |
| Kalite     | ESLint, Prettier, commitlint, husky, lint-staged                                                       |

## Ortamlar

|            | development | preview        | production      |
| ---------- | ----------- | -------------- | --------------- |
| Tetikleyen | elle        | `test`'e merge | `main`'e merge  |
| Paket eki  | `.dev`      | `.preview`     | yok             |
| Dağıtım    | dev client  | APK, link ile  | AAB, mağaza     |
| RevenueCat | Test Store  | isteğe bağlı   | mağaza anahtarı |
| AdMob      | test        | test           | gerçek          |

Paket ekleri sayesinde üçü aynı telefonda yan yana durur.

## Hat

```
feat/* ──PR──> Policy + Quality ──> AI Review ──squash──> dev ───> EAS çalışmaz, yerelde denenir
dev ────PR──> aynı kontroller ─────> senin kararın ─merge─> test ──> preview build / OTA
test ───PR──> aynı kontroller ─────> senin onayın ─merge──> main ──> production build / OTA
```

- **AI Review**: Claude bulguları satıra yazar, kararı `scripts/review-verdict.js` verir. Bir `critical` varsa red ve merge kilidi; yoksa onay. Çıktı alınamazsa red. Kurallar `REVIEW.md`'de.
- **Build mi OTA mı**: native fingerprint değiştiyse build, değişmediyse OTA. Native paket, izin, SDK, `eas.json` ve `app.json` sürümü fingerprint'i değiştirir; JS, metin ve doküman değiştirmez.
- **Maestro** yerelde, kurulu preview uygulamasında çalışır (`maestro test .maestro`). EAS'taki `maestro` işi ücretli plan ister; planda yoksa workflow'un tamamı reddedilir.
- `test` ve `main` hiçbir zaman otomatik merge edilmez. `dev` için `automerge` etiketi yeter.
- **Yerel test**: telefonda development build kurulu olmalı. `dev`'e native değişiklik girerse yenisi alınır.

## Skill'ler

`npm run setup:skills` üç resmi kaynağı kurar. Claude doğru olanı kendisi seçer; `CLAUDE.md`'deki tablo yönlendirir.

**Expo** (`expo` eklentisi, tümü tek seferde gelir). Bu projede iş görenler: `expo-overview`, `expo-router`, `expo-native-ui`, `expo-ui`, `expo-animation`, `expo-design-system`, `expo-dev-client`, `expo-examples`, `expo-upgrade`, `eas-workflows`, `eas-update`, `eas-update-insights`, `eas-app-stores`, `eas-simulator`, `eas-observe`. Gerekmeyenler: `eas-hosting`, `expo-web-to-native`, `expo-dom`, `expo-brownfield`, `expo-data-fetching`.

**RevenueCat** (`revenuecat` eklentisi + MCP). İş görenler: `project-setup`, `integrate-revenuecat`, `paywall`, `paywall-design`, `purchase-flow`, `entitlements-gate`, `testing-purchases`, `troubleshooting`, `product-store-state`, `sdk-compatibility`, `status`, `ad-tracking`. İkinci eklenti `revenuecat-play-billing` native Android SDK'sı içindir, kurulmaz.

**AdMob**: `google-mobile-ads-validate` (yayın öncesi denetim). Google'ın diğerleri native Android, iOS ve Unity kodu üretir; React Native için `monetization` skill'i geçerlidir.

**Projeye özel** (`.claude/skills`): `commit`, `open-pr`, `fix-review`, `new-feature`, `db-migration`, `monetization`, `release`.

## Commit'te yapay zeka imzası

Üç katmanla engellenir: `.claude/settings.json` içinde `attribution` boş, `commit-msg` hook'u reddeder, CI'daki `Policy` ikinci kez denetler.
