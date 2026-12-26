import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { formatDate, todayIso } from '@/shared/lib/date';
import { Button, radius, spacing, Text, useTheme } from '@/shared/ui';

import { STATUS_TONE, statusLabel } from '../components/warranty-row';
import { receiptUri } from '../data/receipt-files';
import { getWarranty } from '../data/warranty-repository';
import { removeWarranty } from '../data/warranty-service';
import { getStatus, type Warranty } from '../domain/warranty';

export function WarrantyDetailScreen({ id }: { id: string }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const [warranty, setWarranty] = useState<Warranty | null | undefined>(undefined);

  useEffect(() => {
    getWarranty(db, id)
      .then(setWarranty)
      .catch(() => setWarranty(null));
  }, [db, id]);

  if (warranty === undefined) return null;
  if (warranty === null) {
    return (
      <View style={[styles.screen, styles.content, { backgroundColor: theme.background }]}>
        <Text>Bu kayıt bulunamadı. Silinmiş olabilir.</Text>
        <Button
          kind="plain"
          title="Listeye dön"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </View>
    );
  }

  const status = getStatus(warranty.expiresOn, todayIso());
  const photo = warranty.receiptFile ? receiptUri(warranty.receiptFile) : null;

  function onDelete(target: Warranty) {
    Alert.alert('Kayıt silinsin mi?', `${target.name} ve fiş fotoğrafı kalıcı olarak silinir.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () =>
          removeWarranty(db, target)
            .then(() => router.back())
            .catch(() => Alert.alert('Silinemedi', 'Tekrar dene.')),
      },
    ]);
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text variant="title" accessibilityRole="header">
        {warranty.name}
      </Text>
      <Text tone={STATUS_TONE[status.kind]}>{statusLabel(status)}</Text>
      <Text tone="muted">
        {`Alış: ${formatDate(warranty.purchasedOn)}\nBitiş: ${formatDate(warranty.expiresOn)}\nSüre: ${warranty.months} ay`}
        {warranty.store ? `\nMağaza: ${warranty.store}` : ''}
      </Text>
      {photo ? (
        <>
          <Image
            source={photo}
            style={styles.photo}
            contentFit="contain"
            accessibilityLabel="Fiş fotoğrafı"
          />
          <Button
            kind="plain"
            title="Fişi paylaş"
            onPress={() => {
              Sharing.shareAsync(photo).catch(() => Alert.alert('Paylaşılamadı', 'Tekrar dene.'));
            }}
          />
        </>
      ) : null}
      <Button kind="danger" title="Kaydı sil" onPress={() => onDelete(warranty)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  photo: { height: 360, borderRadius: radius.md },
});
