import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';

import { formatDate, todayIso } from '@/shared/lib/date';
import { Button, Field, radius, spacing, Text, useTheme } from '@/shared/ui';

import { createWarranty } from '../data/warranty-service';
import {
  parseDraft,
  previewExpiry,
  type DraftErrors,
  type WarrantyDraft,
} from '../domain/warranty';
import { useReceiptPhoto } from '../hooks/use-receipt-photo';

export function NewWarrantyScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const photo = useReceiptPhoto();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [draft, setDraft] = useState<WarrantyDraft>(() => ({
    name: '',
    store: '',
    purchasedOn: todayIso(),
    months: '24',
  }));
  const expiresOn = previewExpiry(draft);
  const set = (key: keyof WarrantyDraft) => (value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  async function onSave() {
    const parsed = parseDraft(draft);
    setErrors(parsed.ok ? {} : parsed.errors);
    if (!parsed.ok) return;
    setSaving(true);
    try {
      await createWarranty(db, parsed.value, photo.uri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.back();
    } catch (error) {
      console.warn('Garanti kaydedilemedi', error);
      Alert.alert('Kaydedilemedi', 'Telefonda boş alan olduğundan emin olup tekrar dene.');
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <Field
        label="Ürün"
        value={draft.name}
        onChangeText={set('name')}
        error={errors.name}
        placeholder="Kablosuz kulaklık"
        testID="name"
      />
      <Field label="Mağaza (isteğe bağlı)" value={draft.store} onChangeText={set('store')} />
      <Field
        label="Satın alma tarihi (yıl-ay-gün)"
        value={draft.purchasedOn}
        onChangeText={set('purchasedOn')}
        error={errors.purchasedOn}
        hint="Fişin üzerindeki tarihi yaz."
        keyboardType="numbers-and-punctuation"
      />
      <Field
        label="Garanti süresi (ay)"
        value={draft.months}
        onChangeText={set('months')}
        error={errors.months}
        hint="2 yıl için 24 yaz."
        keyboardType="number-pad"
      />
      {expiresOn ? <Text tone="primary">{`Garanti bitişi: ${formatDate(expiresOn)}`}</Text> : null}
      {photo.uri ? (
        <Image
          source={photo.uri}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel="Seçilen fiş fotoğrafı"
        />
      ) : null}
      <Button kind="plain" title="Fiş fotoğrafı çek" onPress={photo.takePhoto} />
      <Button kind="plain" title="Galeriden seç" onPress={photo.pickPhoto} />
      <Button title="Kaydet" onPress={onSave} loading={saving} testID="save-warranty" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  photo: { height: 200, borderRadius: radius.md },
});
