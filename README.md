# Garanti Kasası

Fişleri ve garanti sürelerini telefonda saklayan, süre bitmeden haber veren Expo uygulaması. Backend yok.

```bash
npm install
npm run setup:skills   # Expo + RevenueCat + AdMob skill'leri
npm run setup:eas      # EAS projesi, OTA ve ortam değişkenleri
cp .env.example .env.local
npx eas-cli@latest build --profile development --platform android
npm start
```

Expo Go yetmez; AdMob ve mağaza satın alması development build ister.

| Komut                   | Ne yapar                                    |
| ----------------------- | ------------------------------------------- |
| `npm run verify`        | Biçim, lint, tip ve testler (CI ile aynı)   |
| `npm run doctor`        | Expo sürüm uyumunu denetler                 |
| `maestro test .maestro` | Kurulu preview uygulamasında uçtan uca test |

- [Kurulum ve GitHub ayarları](docs/KURULUM.md)
- [Mimari, teknik ihtiyaçlar ve skill'ler](docs/MIMARI.md)
