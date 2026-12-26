import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Text } from './text';
import { radius, spacing, useTheme } from './theme';

type Props = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
};

export function Button({ title, onPress, kind = 'primary', loading, disabled, testID }: Props) {
  const theme = useTheme();
  const inactive = disabled || loading;
  const tone = kind === 'primary' ? 'onPrimary' : kind === 'danger' ? 'danger' : 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && { backgroundColor: theme.primary },
        { opacity: inactive ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme[tone]} />
      ) : (
        <Text variant="heading" tone={tone}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
