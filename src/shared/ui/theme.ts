import { useColorScheme } from 'react-native';

const palette = {
  light: {
    background: '#F6F5F2',
    surface: '#FFFFFF',
    text: '#1B1F1D',
    muted: '#5D6662',
    border: '#DDDFDA',
    primary: '#1F6B4F',
    onPrimary: '#FFFFFF',
    warning: '#8A5200',
    danger: '#B3261E',
  },
  dark: {
    background: '#111413',
    surface: '#1C211F',
    text: '#EEF1EF',
    muted: '#A3ADA8',
    border: '#313835',
    primary: '#7FD1AE',
    onPrimary: '#0B2A1E',
    warning: '#F2B45C',
    danger: '#F2B8B5',
  },
};

export type Theme = typeof palette.light;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { md: 12 } as const;

export function useTheme(): Theme {
  return palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
