import * as Haptics from 'expo-haptics';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Button, spacing, Text } from '@/shared/ui';

/** Production dışında görünür. Yeni Expo modüllerini burada dene, sonra özelliğe taşı. */
export function LabScreen() {
  const [message, setMessage] = useState('OTA durumunu görmek için denetle.');

  async function checkUpdate() {
    if (!Updates.isEnabled) {
      setMessage('OTA, development build içinde kapalıdır. Preview build ile dene.');
      return;
    }
    try {
      const { isAvailable } = await Updates.checkForUpdateAsync();
      if (!isAvailable) return setMessage('Yeni güncelleme yok.');
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (error) {
      setMessage(`Denetlenemedi: ${String(error)}`);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text variant="heading">OTA</Text>
      <Text tone="muted">
        {`Kanal: ${Updates.channel ?? '-'}\nRuntime: ${Updates.runtimeVersion ?? '-'}\n${message}`}
      </Text>
      <Button title="Güncellemeyi denetle ve uygula" onPress={checkUpdate} />
      <Text variant="heading">Haptics</Text>
      <Button kind="plain" title="Titreşimi dene" onPress={() => Haptics.selectionAsync()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: spacing.md, gap: spacing.md } });
