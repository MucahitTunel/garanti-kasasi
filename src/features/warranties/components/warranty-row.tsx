import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDate, todayIso } from '@/shared/lib/date';
import { radius, spacing, Text, useTheme } from '@/shared/ui';

import { getStatus, type Warranty, type WarrantyStatus } from '../domain/warranty';

export function statusLabel({ kind, daysLeft }: WarrantyStatus): string {
  if (kind === 'expired') return 'Süresi doldu';
  return daysLeft === 0 ? 'Bugün bitiyor' : `${daysLeft} gün kaldı`;
}

export const STATUS_TONE = { active: 'primary', expiring: 'warning', expired: 'danger' } as const;

export function WarrantyRow({ warranty }: { warranty: Warranty }) {
  const theme = useTheme();
  const status = getStatus(warranty.expiresOn, todayIso());
  return (
    <Link href={{ pathname: '/warranty/[id]', params: { id: warranty.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${warranty.name}, ${statusLabel(status)}`}
        style={StyleSheet.flatten([
          styles.row,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ])}
      >
        <View style={styles.main}>
          <Text variant="heading" numberOfLines={1}>
            {warranty.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {[warranty.store, formatDate(warranty.expiresOn)].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Text variant="caption" tone={STATUS_TONE[status.kind]}>
          {statusLabel(status)}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
  },
  main: { flex: 1, gap: spacing.xs },
});
