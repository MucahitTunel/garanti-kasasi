---
name: release
description: Production yayını, OTA güncellemesi, mağazaya gönderme ve geri alma. Kullanıcı "yayınla", "sürüm çıkar", "OTA gönder", "geri al" dediğinde kullan.
---

# Yayın

## `main`'e merge ne yapar

`.eas/workflows/production-android.yml` native fingerprint hesaplar:

- Aynı fingerprint'li production build **yoksa** → yeni production build.
- **Varsa** (yalnız JS/asset değişti) → `production` kanalına OTA.

Yeni build'i zorlamak için `app.json` içindeki `version`'ı artır; sürüm fingerprint'in parçasıdır.

## Sürüm çıkar

1. Preview otomatik çalışmaz. Cihazda denenecekse kullanıcıya sor, sonra `npx eas-cli@latest workflow:run .eas/workflows/preview-android.yml --ref test` (native değişiklik varsa build, yoksa OTA). Maestro'yu kurulu preview uygulamasında yerelde çalıştır: `maestro test .maestro`.
2. Mağazaya yeni sürüm gidecekse `feat` için minör, `fix` için yama artır (`chore/release-x-y-z` → `dev` PR'ı, sonra `dev` → `test`).
3. `open-pr` ile `test` → `main` PR'ı aç. Gövdeye build mi OTA mı çıkacağını yaz. **Merge'i kullanıcı yapar.**
4. Build çıktıysa Play Internal testing'e ve TestFlight'a kendiliğinden gider. Gönderim adımı hata verirse elle: Android `npx eas-cli@latest workflow:run .eas/workflows/submit-android.yml` (ilk Play yüklemesi elle yapılır), iOS `.eas/workflows/submit-ios.yml` (TestFlight).

## OTA kuralları

- Native paket, izin, ikon ve SDK değişikliği OTA ile gitmez.
- Kullanıcı güncellemeyi genelde ikinci soğuk açılışta görür.
- Sağlık takibi: `expo:eas-update-insights`.

## Geri alma

1. Sorunlu sürümü bul: `npx eas-cli@latest update:list --branch production`.
2. `npx eas-cli@latest update:rollback` ile önceki güncellemeye veya build içindeki sürüme dön. Komutu çalıştırmadan önce hedefi kullanıcıya onaylat.
3. Kalıcı çözüm `hotfix/*` → `main`. Aksi halde sonraki yayın hatayı geri getirir.

OTA geri alma veritabanını geri almaz; bkz. `db-migration`.
