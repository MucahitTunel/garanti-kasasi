import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { useTheme, type Theme } from './theme';

type Props = TextProps & { variant?: keyof typeof styles; tone?: keyof Theme };

export function Text({ variant = 'body', tone = 'text', style, ...props }: Props) {
  const theme = useTheme();
  return <RNText {...props} style={[styles[variant], { color: theme[tone] }, style]} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700' },
  heading: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22 },
  caption: { fontSize: 14, lineHeight: 19 },
});
