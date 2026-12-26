import Purchases, { LOG_LEVEL, type CustomerInfo } from 'react-native-purchases';
import RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';

import { env, variant } from '@/shared/config/env';

/** RevenueCat panelindeki entitlement kimliğiyle birebir aynı olmalı. */
export const PRO_ENTITLEMENT = 'pro';

let configured = false;

export function configurePurchases(): boolean {
  if (configured) return true;
  const apiKey = env.revenueCatKey;
  if (!apiKey) {
    console.warn('RevenueCat anahtarı yok; satın alma kapalı.');
    return false;
  }
  // Test Store anahtarı release build'de bilerek çöker; preview/production'a sızmasını engelle.
  if (apiKey.startsWith('test_') && variant !== 'development') {
    console.error('Test Store anahtarı yalnızca development ortamında kullanılabilir.');
    return false;
  }
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey });
  configured = true;
  return true;
}

export const isConfigured = () => configured;

export function hasPro(info: Pick<CustomerInfo, 'entitlements'>): boolean {
  return info.entitlements.active[PRO_ENTITLEMENT] !== undefined;
}

/** Paneldeki paywall'ı açar. Kullanıcı Pro olduysa true döner. */
export async function showPaywall(): Promise<boolean> {
  if (!configured) return false;
  const result = await RevenueCatUI.presentPaywall();
  return result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED;
}

export async function restorePurchases(): Promise<boolean> {
  if (!configured) return false;
  return hasPro(await Purchases.restorePurchases());
}
