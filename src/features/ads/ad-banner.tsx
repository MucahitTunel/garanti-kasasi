import { useState } from 'react';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

import { usePro } from '@/features/purchases';
import { env, isProduction } from '@/shared/config/env';

import { useAdsReady } from './consent';

/** Gerçek reklam birimi yalnızca production'da; kendi reklamına tıklamak hesabı kapattırabilir. */
const unitId = isProduction ? env.bannerUnitId : TestIds.ADAPTIVE_BANNER;

export function AdBanner() {
  const { isPro, ready } = usePro();
  const canShow = useAdsReady(ready && !isPro && Boolean(unitId));
  const [failed, setFailed] = useState(false);

  if (!canShow || failed || !unitId) return null;
  return (
    <BannerAd
      unitId={unitId}
      size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
      onAdFailedToLoad={() => setFailed(true)}
    />
  );
}
