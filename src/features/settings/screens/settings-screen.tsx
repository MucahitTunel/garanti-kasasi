import Constants from 'expo-constants';
import { Link } from 'expo-router';
import * as Updates from 'expo-updates';
import { Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { showAdPrivacyOptions } from '@/features/ads';
import { useLockSetting } from '@/features/app-lock';
import { isConfigured, restorePurchases, showPaywall, usePro } from '@/features/purchases';
import { isProduction, variant } from '@/shared/config/env';
import { Button, spacing, Text, useTheme } from '@/shared/ui';

export function SettingsScreen() {
  const theme = useTheme();
  const { isPro } = usePro();
  const lock = useLockSetting();

  async function onUpgrade() {
    if (!isConfigured()) {
      Alert.alert('Mağazaya ulaşılamıyor', 'Satın alma şu anda kullanılamıyor.');
      return;
    }
    await showPaywall().catch(() => Alert.alert('Açılamadı', 'Bağlantını kontrol et.'));
  }

  async function onRestore() {
    try {
      const restored = await restorePurchases();
      Alert.alert(restored ? 'Pro geri yüklendi' : 'Satın alma bulunamadı');
    } catch {
      Alert.alert('Geri yüklenemedi', 'Bağlantını kontrol edip tekrar dene.');
    }
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title" accessibilityRole="header">
          Ayarlar
        </Text>
        <Text variant="heading" accessibilityRole="header">
          Güvenlik
        </Text>
        <View style={styles.row}>
          <Text style={styles.grow}>Uygulama kilidi</Text>
          <Switch
            accessibilityLabel="Uygulama kilidi"
            accessibilityHint="Açıkken uygulamaya girmek için telefonunun kilidini kullanırsın."
            value={lock.enabled === true}
            disabled={lock.enabled === null}
            onValueChange={lock.change}
          />
        </View>
        <Text variant="caption" tone="muted">
          Açıkken uygulamaya girmek için telefonunun kilidini kullanırsın.
        </Text>
        <Text variant="heading" accessibilityRole="header">
          Pro sürüm
        </Text>
        {isPro ? (
          <Text tone="primary">Pro etkin: sınırsız kayıt, reklamsız.</Text>
        ) : (
          <Button title="Pro'ya geç" onPress={onUpgrade} />
        )}
        <Button kind="plain" title="Satın almayı geri yükle" onPress={onRestore} />
        <Text variant="heading" accessibilityRole="header">
          Gizlilik
        </Text>
        <Text variant="caption" tone="muted">
          Kayıtların yalnız bu telefonda durur. Uygulamayı silersen kayıtların da silinir.
        </Text>
        <Button
          kind="plain"
          title="Reklam gizliliği"
          onPress={() => {
            showAdPrivacyOptions().catch(() =>
              Alert.alert(
                'Seçenek yok',
                'Bulunduğun bölgede ek reklam gizliliği ayarı gerekmiyor.',
              ),
            );
          }}
        />
        {!isProduction ? (
          <Link href="/lab">
            <Text tone="primary">Lab ekranı (OTA denemesi)</Text>
          </Link>
        ) : null}
        <Text variant="caption" tone="muted">
          {`Sürüm ${Constants.expoConfig?.version} · ${variant}\nGüncelleme: ${
            Updates.updateId ?? 'build içindeki'
          }`}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  grow: { flex: 1 },
});
