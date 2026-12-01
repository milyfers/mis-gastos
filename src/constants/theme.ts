import '@/global.css';

import { Platform } from 'react-native';

/** Plum ink, lavender paper and a marigold highlight. */
export const Colors = {
  light: {
    text: '#25103B',
    background: '#F5F1FF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E7DFFF',
    textSecondary: '#6A5C84',
    border: '#25103B',
    action: '#25103B',
    onAction: '#F5F1FF',
    accent: '#FFB320',
    onAccent: '#25103B',
    danger: '#C62828',
  },
  dark: {
    text: '#F5F1FF',
    background: '#17102A',
    backgroundElement: '#241A3D',
    backgroundSelected: '#352A55',
    textSecondary: '#B7AACF',
    border: '#F5F1FF',
    action: '#FFB320',
    onAction: '#17102A',
    accent: '#FFB320',
    onAccent: '#17102A',
    danger: '#FF8A80',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Same plum as the splash screen and the app icon. */
export const Brand = {
  plum: '#25103B',
  pearl: '#F5F1FF',
} as const;

/** Fraunces for headlines and money, DM Sans for everything else. Loaded in src/app/_layout.tsx */
export const Typeface = {
  display: 'Fraunces_700Bold',
  displayBlack: 'Fraunces_900Black',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

export const Fonts = Platform.select({
  ios: { mono: 'ui-monospace' },
  default: { mono: 'monospace' },
  web: { mono: 'var(--font-mono)' },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Space the bottom tab bar needs at the end of every screen. */
export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 96 }) ?? 0;
export const MaxContentWidth = 640;
