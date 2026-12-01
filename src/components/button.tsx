import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, Typeface } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  busy?: boolean;
  variant?: 'primary' | 'accent' | 'outline';
};

/** Button that "sinks" into its shadow when you press it. */
export function Button({ label, busy, disabled, variant = 'primary', style, ...rest }: ButtonProps) {
  const theme = useTheme();

  const background =
    variant === 'accent' ? theme.accent : variant === 'outline' ? theme.backgroundElement : theme.action;
  const textColor =
    variant === 'accent' ? theme.onAccent : variant === 'outline' ? theme.text : theme.onAction;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || busy}
      style={(state) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: theme.border,
          boxShadow: state.pressed ? `1px 1px 0px ${theme.border}` : `4px 4px 0px ${theme.border}`,
          transform: state.pressed ? [{ translateX: 3 }, { translateY: 3 }] : [],
          opacity: busy || disabled ? 0.6 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {busy ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <ThemedText style={[styles.label, { color: textColor }]}>{label}</ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 2,
    borderRadius: 12,
    minHeight: 54,
    paddingHorizontal: Spacing.four,
    marginRight: 4,
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: Typeface.bodyBold, fontSize: 16 },
});
