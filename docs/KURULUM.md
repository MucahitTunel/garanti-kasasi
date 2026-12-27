# Kurulum

Sıra önemli: branch koruması en sona kalmalı, yoksa ilk push'u engeller.

## 1. Yerel

1. Node 22+, Git, GitHub CLI (`gh`) ve Claude Code kurulu olsun.
2. `git init -b main && npm install` (`npm install` git hook'larını kurar; önce `git init` gerekir).
3. `npm run setup:skills`. Sonra Claude Code'da `/mcp` ile Expo ve RevenueCat'e giriş yap.
4. `app.config.ts` içindeki `BASE_ID`'yi (Android ve iOS ayrı) kendine göre değiştir ve `.maestro/add-warranty.yaml` içindeki `appId`'yi eşle. **İlk mağaza yüklemesinden sonra değişmez.**
5. `npm run setup:eas`. RevenueCat ve AdMob değerleri hazır değilse boş geç.
6. İlk commit: `git add -A && git commit -m "chore: proje iskeleti"`. Hook, ilk commit'e `main`'de izin verir.
7. Android imza anahtarını bir kez oluştur: `APP_VARIANT=production npx eas-cli@latest credentials -p android` (preview için `APP_VARIANT=preview`). Değişken yazılmazsa imza `.dev` kimliğine kurulur. Otomatik build'ler soru soramaz.

## 2. GitHub

```bash
git remote add origin <repo>
git push -u origin main
git switch -c test
git push -u origin test
git switch -c dev
git push -u origin dev
```

`git push` sırasında hook tip kontrolü ve testleri çalıştırır.

**Settings > General > Pull Requests**

- Allow squash merging: açık, varsayılan mesaj **Pull request title**
- Allow merge commits: açık (`dev` → `test` ve `test` → `main` için)
- Allow auto-merge: açık
- Automatically delete head branches: açık (`dev` ve `test` koruma kuralıyla silinmekten korunur; kural yoksa `dev` ilk `dev` → `test` merge'ünde silinir)

**Settings > Actions > General**

- **Allow GitHub Actions to create and approve pull requests**: açık. AI onayı bununla verilir.

**Settings > Secrets and variables > Actions**: ikisinden biri

- `ANTHROPIC_API_KEY` ya da
- `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token` komutuyla alınır)

**Issues > Labels**: `automerge` etiketini oluştur.

**Settings > Rules > Rulesets**: hedef `main`, `test` ve `dev`

- Restrict deletions, Block force pushes
- Require a pull request before merging: 1 onay, "Dismiss stale approvals" açık
- Allowed merge methods: `dev` için yalnız **Squash**, `test` ve `main` için yalnız **Merge**
- Require status checks: `Policy`, `Quality`, `AI Review` (ilk PR çalıştıktan sonra listede çıkar)
- "Require branches to be up to date": kapalı (merge commit'leri `dev` ve `test`'i hep geride gösterir)
- "Require linear history": kapalı

Kendi PR'ını onaylayamazsın; 1 onayı AI Review'un botu verir. Onu kaldırırsan onay sayısını 0 yap.

## 3. Expo

1. expo.dev > proje > Settings > GitHub: repoyu bağla. `.eas/workflows` bundan sonra push ile tetiklenir.
2. `main`'e ilk merge production build'i başlatır. Preview elle başlatılır: `npx eas-cli@latest workflow:run .eas/workflows/preview-android.yml --ref test`.
3. Production build, `ADMOB_ANDROID_APP_ID` yoksa bilerek hata verir.

## 4. RevenueCat

Claude Code'da: "`revenuecat:project-setup` ile `pro` entitlement'ı, `default` offering'i ve `pro_lifetime` ürününü kur".

1. Önce Test Store'u aç; `test_` anahtarı `development` ortamına gider. Mağaza hesabı olmadan satın alma akışını denersin.
2. Panelde paywall tasarla ve yayınla.
3. Google Play'de uygulama (`BASE_ID.android`) ve `pro_lifetime` ürünü oluşunca servis hesabını RevenueCat'e bağla; `goog_` anahtarını `production` ortamına yaz.
4. Preview'ın paket adı farklıdır (`.preview`); mağaza satın alması orada çalışmaz. Gerçek mağaza testini production build'iyle Play **internal** kanalında, lisans testçisi hesabıyla yap.

## 5. AdMob

1. Uygulamayı ve bir "Uyarlanabilir banner" birimini oluştur, kimlikleri `npm run setup:eas` ile gir.
2. Privacy & messaging altında Avrupa (GDPR) mesajını yayınla. Mesaj yoksa ilgili bölgelerde reklam çıkmaz.

## 6. iOS

1. App Store Connect'te `BASE_ID.ios` kimliğiyle uygulamayı oluştur. App Information'daki Apple ID numarasını `eas.json` içinde `submit.production.ios.ascAppId` olarak yaz.
2. AdMob'da iOS için ayrı uygulama ve banner birimi oluştur, `npm run setup:eas` ile gir. Production build, `ADMOB_IOS_APP_ID` yoksa bilerek hata verir.
3. `APP_VARIANT=production npx eas-cli@latest credentials -p ios` ile production imzasını ve App Store Connect API anahtarını kur.
4. `main`'e merge, iOS production build'ini veya OTA'yı da başlatır (`production-ios.yml`). İlk üç adım eksikse build hata verir.
5. Build bitince TestFlight'a kendiliğinden gider. App Store incelemesine App Store Connect'ten gönderilir.

`preview-ios.yml` kayıtlı test cihazı ister; ilk sürümler TestFlight'ta denenir.
