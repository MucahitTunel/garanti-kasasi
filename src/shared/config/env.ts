import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type AppVariant = 'development' | 'preview' | 'production';

export const variant = (Constants.expoConfig?.extra?.variant ?? 'development') as AppVariant;
export const isProduction = variant === 'production';

// EXPO_PUBLIC_ değişkenleri Metro tarafından satır içine yazılır; bu yüzden tam adıyla okunmalı.
export const env = {
  revenueCatKey: Platform.select({
    ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
    android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
  }),
  bannerUnitId: Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS,
    android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID,
  }),
};
