---
name: monetization
description: Bu projede RevenueCat satın alma, paywall, Pro yetkisi ve AdMob reklam kuralları. Fiyat, Pro özelliği, paywall, geri yükleme, banner, rıza veya reklam birimi işlerinde kullan.
---

# Satın alma ve reklam

Bu dosya projenin kararlarını tutar; SDK ayrıntısı için resmi skill'i oku.

| İş                                  | Skill                                                      |
| ----------------------------------- | ---------------------------------------------------------- |
| Panelde proje, ürün, offering kurma | `revenuecat:project-setup`                                 |
| Paywall gösterme / tasarlama        | `revenuecat:paywall`, `revenuecat:paywall-design`          |
| Satın alma, geri yükleme, yetki     | `revenuecat:purchase-flow`, `revenuecat:entitlements-gate` |
| Test satın alması                   | `revenuecat:testing-purchases`                             |
| Boş offering, açılmayan yetki       | `revenuecat:troubleshooting`                               |
| Mağaza ürün durumu                  | `revenuecat:product-store-state`                           |
| Reklam geliri takibi                | `revenuecat:ad-tracking`                                   |
| Yayın öncesi AdMob denetimi         | `google-mobile-ads-validate`                               |

Kullanmadıklarımız: `webhooks` (backend yok), `identify-user` (hesap yok), `migrate*`.

## RevenueCat

- Model: tek seferlik (non-consumable) `pro_lifetime` → entitlement `pro` → offering `default`. Pro = sınırsız kayıt + reklamsız.
- SDK'ya yalnız `src/features/purchases` dokunur. Diğerleri `usePro()` ve `showPaywall()` kullanır.
- Yetkinin tek kaynağı `CustomerInfo`. Pro durumunu SQLite'a veya ayarlara yazma.
- `ready` false iken durum bilinmiyordur: reklam gösterme, kilit de gösterme.
- Fiyat metnini koda yazma; mağazadan gelir.
- "Satın almayı geri yükle" düğmesi hep görünür kalır (App Store şartı).
- `test_` anahtarı yalnız `development`. Release build'de çöker; `configurePurchases` bunu engeller.
- Panelde değişiklik yapmadan önce (ürün, fiyat, offering) kullanıcıdan onay al.

## AdMob

- Kütüphane `react-native-google-mobile-ads`. Kod yazmadan önce `node_modules/react-native-google-mobile-ads/AGENTS.md` dosyasını oku; Google'ın skill'leri native Android/iOS için yazılmıştır, kod örneklerini kopyalama.
- Sıra: rıza (`AdsConsent`) → `mobileAds().initialize()` → reklam.
- Production dışında yalnız `TestIds`. Gerçek reklam birimiyle geliştirme yapma ve kendi reklamına tıklama.
- Banner yalnız liste ekranında. Kayıt ekleme, detay, kilit ve paywall'da reklam yok.
- Yeni reklam türü `src/features/ads`'e eklenir ve `usePro()` kontrolünden geçer.
