import { useLocalSearchParams } from 'expo-router';

import { WarrantyDetailScreen } from '@/features/warranties';

export default function WarrantyRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WarrantyDetailScreen id={id} />;
}
