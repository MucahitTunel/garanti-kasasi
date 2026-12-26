import { useEffect, useState } from 'react';
import mobileAds, { AdsConsent } from 'react-native-google-mobile-ads';

import { isProduction } from '@/shared/config/env';

let startup: Promise<boolean> | null = null;

/** Sıra önemlidir: önce rıza (UMP/ATT), sonra SDK. Rıza yoksa SDK hiç başlatılmaz. */
async function start(): Promise<boolean> {
  try {
    await AdsConsent.gatherConsent();
  } catch (error) {
    // Çevrimdışı olabilir; önceki oturumun rızası hâlâ geçerliyse devam edilir.
    console.warn('Reklam rızası alınamadı', error);
  }
  const { canRequestAds } = await AdsConsent.getConsentInfo();
  // Örnek AdMob kimliğinde rıza formu yoktur; test reklamları rıza olmadan gösterilebilir.
  if (!canRequestAds && isProduction) return false;
  await mobileAds().initialize();
  return true;
}

export function useAdsReady(enabled: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    startup ??= start().catch((error) => {
      console.warn('Reklam SDK başlatılamadı', error);
      return false;
    });
    startup.then((value) => active && setReady(value));
    return () => {
      active = false;
    };
  }, [enabled]);
  return enabled && ready;
}

export async function showAdPrivacyOptions(): Promise<void> {
  await AdsConsent.requestInfoUpdate();
  await AdsConsent.showPrivacyOptionsForm();
}
