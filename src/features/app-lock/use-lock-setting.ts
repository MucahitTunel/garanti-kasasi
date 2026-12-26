import * as LocalAuthentication from 'expo-local-authentication';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { getSetting, setSetting } from '@/shared/db';

export function useLockSetting() {
  const db = useSQLiteContext();
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    getSetting(db, 'app_lock_enabled')
      .then((value) => setEnabled(value === '1'))
      .catch(() => setEnabled(false));
  }, [db]);

  async function change(next: boolean) {
    if (next) {
      // Ekran kilidi olmayan cihazda kilidi açmak kullanıcıyı dışarıda bırakırdı.
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      if (level === LocalAuthentication.SecurityLevel.NONE) {
        Alert.alert('Ekran kilidi yok', 'Önce telefonunda PIN, desen veya biyometri kur.');
        return;
      }
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Kasa kilidini değiştir',
    });
    if (!result.success) return;
    await setSetting(db, 'app_lock_enabled', next ? '1' : '0');
    setEnabled(next);
  }

  return { enabled, change };
}
