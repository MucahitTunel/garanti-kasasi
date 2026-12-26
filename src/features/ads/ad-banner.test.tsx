import { render, screen } from '@testing-library/react-native';

import { usePro } from '@/features/purchases';

import { AdBanner } from './ad-banner';
import { useAdsReady } from './consent';

jest.mock('react-native-google-mobile-ads', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    BannerAd: () => <View testID="banner" />,
    BannerAdSize: {},
    TestIds: { ADAPTIVE_BANNER: 'test' },
  };
});
jest.mock('@/features/purchases', () => ({ usePro: jest.fn() }));
jest.mock('./consent', () => ({ useAdsReady: jest.fn((enabled: boolean) => enabled) }));

test.each([
  ['Pro kullanıcı', { isPro: true, ready: true }, false],
  ['Pro durumu henüz bilinmiyor', { isPro: false, ready: false }, false],
  ['ücretsiz kullanıcı', { isPro: false, ready: true }, true],
])('%s', async (_, pro, visible) => {
  jest.mocked(usePro).mockReturnValue(pro);
  await render(<AdBanner />);
  expect(screen.queryByTestId('banner') !== null).toBe(visible);
  expect(useAdsReady).toHaveBeenLastCalledWith(visible);
});
