import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { AppLockGate } from '@/features/app-lock';
import { ProProvider } from '@/features/purchases';
import { configureNotifications } from '@/features/reminders';
import { isProduction } from '@/shared/config/env';
import { migrate } from '@/shared/db';

export { ErrorBoundary } from 'expo-router';

configureNotifications();

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName="garanti.db" onInit={migrate}>
        <ProProvider>
          <AppLockGate>
            <Stack screenOptions={{ headerBackTitle: 'Geri' }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="warranty/new" options={{ title: 'Yeni ürün' }} />
              <Stack.Screen name="warranty/[id]" options={{ title: 'Garanti' }} />
              <Stack.Protected guard={!isProduction}>
                <Stack.Screen name="lab" options={{ title: 'Lab' }} />
              </Stack.Protected>
            </Stack>
          </AppLockGate>
        </ProProvider>
      </SQLiteProvider>
    </ThemeProvider>
  );
}
