import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Typeface } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'display' | 'title' | 'subtitle' | 'small' | 'smallBold' | 'link' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[
        { color: theme[themeColor ?? 'text'] },
        type === 'default' && styles.default,
        type === 'display' && styles.display,
        type === 'title' && styles.title,
        type === 'subtitle' && styles.subtitle,
        type === 'small' && styles.small,
        type === 'smallBold' && styles.smallBold,
        type === 'link' && [styles.link, { color: theme.text }],
        type === 'code' && styles.code,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: { fontFamily: Typeface.body, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: Typeface.bodyMedium, fontSize: 14, lineHeight: 20 },
  smallBold: { fontFamily: Typeface.bodyBold, fontSize: 14, lineHeight: 20 },
  display: { fontFamily: Typeface.displayBlack, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: Typeface.displayBlack, fontSize: 40, lineHeight: 44, letterSpacing: -0.5 },
  subtitle: { fontFamily: Typeface.display, fontSize: 26, lineHeight: 32 },
  link: { fontFamily: Typeface.bodyBold, fontSize: 15, lineHeight: 24, textDecorationLine: 'underline' },
  code: { fontFamily: Fonts.mono, fontSize: 12 },
});
