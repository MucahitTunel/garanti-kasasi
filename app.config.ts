import type { ConfigContext, ExpoConfig } from 'expo/config';

import skAdNetworkItems from './skadnetwork-ids.json';

type Variant = 'development' | 'preview' | 'production';

/** Mağazaya ilk yüklemeden sonra DEĞİŞTİRİLEMEZ. iOS'ta `.app` kimliği alınmış olduğu için ayrı. */
const BASE_ID = {
  android: 'com.garantikasasi.app',
  ios: 'com.garantikasasi.mobile',
};

/** Google'ın herkese açık örnek AdMob uygulama kimlikleri; yalnızca production dışında kullanılır. */
const SAMPLE_ADMOB = {
  android: 'ca-app-pub-3940256099942544~3347511713',
  ios: 'ca-app-pub-3940256099942544~1458002511',
};

const VARIANTS: Record<Variant, { name: string; suffix: string }> = {
  development: { name: 'Garanti (Dev)', suffix: '.dev' },
  preview: { name: 'Garanti (Test)', suffix: '.preview' },
  production: { name: 'Garanti Kasası', suffix: '' },
};

function getVariant(): Variant {
  const value = process.env.APP_VARIANT;
  if (!value) {
    // Bulutta değişken unutulursa yanlış kimlikle build almak yerine erken dur.
    if (process.env.EAS_BUILD) throw new Error('APP_VARIANT tanımlı değil (npm run setup:eas).');
    return 'development';
  }
  if (!(value in VARIANTS)) throw new Error(`Geçersiz APP_VARIANT: ${value}`);
  return value as Variant;
}

function admobId(variant: Variant, platform: 'android' | 'ios'): string {
  const id =
    platform === 'android' ? process.env.ADMOB_ANDROID_APP_ID : process.env.ADMOB_IOS_APP_ID;
  if (variant !== 'production') return SAMPLE_ADMOB[platform];
  if (!id && process.env.EAS_BUILD_PLATFORM === platform) {
    throw new Error(`Production build için ADMOB_${platform.toUpperCase()}_APP_ID gerekli.`);
  }
  return id || SAMPLE_ADMOB[platform];
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = getVariant();
  const { name, suffix } = VARIANTS[variant];

  return {
    ...config,
    name,
    slug: config.slug ?? 'garanti-kasasi',
    scheme: variant === 'production' ? 'garantikasasi' : `garantikasasi-${variant}`,
    ios: { ...config.ios, bundleIdentifier: BASE_ID.ios + suffix },
    android: { ...config.android, package: BASE_ID.android + suffix },
    plugins: [
      ...(config.plugins ?? []),
      [
        'react-native-google-mobile-ads',
        {
          androidAppId: admobId(variant, 'android'),
          iosAppId: admobId(variant, 'ios'),
          // SDK, kullanıcı rızası alınmadan ölçüme başlamasın.
          delayAppMeasurementInit: true,
          // iOS reklam ölçümü. Kaynak: developers.google.com/admob/ios/3p-skadnetworks
          skAdNetworkItems,
          userTrackingUsageDescription:
            'Bu izin, sana daha ilgili reklamlar gösterebilmek için kullanılır.',
        },
      ],
    ],
    extra: { ...config.extra, variant },
  };
};
