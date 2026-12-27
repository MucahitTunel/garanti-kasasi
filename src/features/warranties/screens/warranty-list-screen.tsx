import { useSQLiteContext } from 'expo-sqlite';
import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AdBanner } from '@/features/ads';
import { showPaywall, usePro } from '@/features/purchases';
import { todayIso } from '@/shared/lib/date';
import { Button, spacing, Text, useTheme } from '@/shared/ui';

import { WarrantyRow } from '../components/warranty-row';
import { countWarranties } from '../data/warranty-repository';
import { canAddWarranty, EXPIRING_SOON_DAYS } from '../domain/warranty';
import { summarize } from '../domain/warranty-summary';
import { useWarranties } from '../hooks/use-warranties';

export function WarrantyListScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const { isPro } = usePro();
  const { items, status } = useWarranties();
  const summary = summarize(items, todayIso());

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
          <View style={styles.header}>
            <Text variant="title" accessibilityRole="header">
              Garantilerim
            </Text>
            {items.length > 0 ? (
              <Text variant="caption" tone="muted">
                {`${items.length} ürün · ${summary.active + summary.expiring} garantide${summary.expired > 0 ? ` · ${summary.expired} süresi dolmuş` : ''}`}
              </Text>
            ) : null}
            {summary.expiring > 0 ? (
              <Text variant="caption" tone="warning">
                {`${summary.expiring} ürünün garantisi ${EXPIRING_SOON_DAYS} gün içinde bitiyor.`}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          status === 'loading' ? undefined : (
            <Text tone="muted">
              {status === 'error'
                ? 'Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'
                : 'Henüz kayıt yok. Fişini ekle, garantin bitmeden haber verelim.'}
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
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  footer: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
});
