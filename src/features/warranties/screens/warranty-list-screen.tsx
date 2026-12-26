import { useSQLiteContext } from 'expo-sqlite';
import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AdBanner } from '@/features/ads';
import { showPaywall, usePro } from '@/features/purchases';
import { Button, spacing, Text, useTheme } from '@/shared/ui';

import { WarrantyRow } from '../components/warranty-row';
import { countWarranties } from '../data/warranty-repository';
import { canAddWarranty } from '../domain/warranty';
import { useWarranties } from '../hooks/use-warranties';

export function WarrantyListScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const { isPro } = usePro();
  const { items, status } = useWarranties();

  async function onAdd() {
    if (canAddWarranty(await countWarranties(db), isPro) || (await showPaywall())) {
      router.push('/warranty/new');
    }
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <WarrantyRow warranty={item} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text variant="title" accessibilityRole="header">
            Garantilerim
          </Text>
        }
        ListEmptyComponent={
          status === 'loading' ? undefined : (
            <Text tone="muted">
              {status === 'error'
                ? 'Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'
                : 'Henüz kayıt yok. İlk ürününü ekle, süresi bitmeden haber verelim.'}
            </Text>
          )
        }
      />
      <View style={styles.footer}>
        <Button title="Ürün ekle" onPress={onAdd} testID="add-warranty" />
      </View>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { padding: spacing.md, gap: spacing.sm, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
});
