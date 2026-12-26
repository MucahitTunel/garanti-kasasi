import * as LocalAuthentication from 'expo-local-authentication';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { getSetting } from '@/shared/db';
import { Button, spacing, Text, useTheme } from '@/shared/ui';

/**
 * Kilit örtüsü Stack'in üstündedir. Native modal bunun da üstüne çıkar; bu yüzden
 * route'larda presentation: 'modal' kullanma.
 * Açılışta ve arka plandan dönüşte kilitler. İçerik altta kalır, form verisi kaybolmaz.
 */
export function AppLockGate({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [locked, setLocked] = useState<boolean | null>(null);
  const prompting = useRef(false);

  const unlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    try {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      const open =
        level === LocalAuthentication.SecurityLevel.NONE ||
        (
          await LocalAuthentication.authenticateAsync({
            promptMessage: 'Garanti Kasası kilidini aç',
          })
        ).success;
      if (open) setLocked(false);
    } finally {
      prompting.current = false;
    }
  }, []);

  useEffect(() => {
    let wasBackground = false;

    async function lock({ prompt }: { prompt: boolean }) {
      const enabled = (await getSetting(db, 'app_lock_enabled').catch(() => null)) === '1';
      setLocked(enabled);
      if (enabled && prompt) await unlock();
    }

    void lock({ prompt: true });
    const subscription = AppState.addEventListener('change', (state) => {
      // Biyometri penceresinin kendisi de durum değiştirir; o sırada yeniden kilitleme.
      if (prompting.current) return;
      if (state === 'background') {
        wasBackground = true;
        void lock({ prompt: false });
      } else if (state === 'active' && wasBackground) {
        wasBackground = false;
        void lock({ prompt: true });
      }
    });
    return () => subscription.remove();
  }, [db, unlock]);

  return (
    <View style={styles.fill}>
      {children}
      {locked !== false ? (
        <View
          accessibilityViewIsModal
          style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: theme.background }]}
        >
          {locked ? (
            <>
              <Text variant="title">Kasa kilitli</Text>
              <Button title="Kilidi aç" onPress={unlock} />
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cover: { alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
});
