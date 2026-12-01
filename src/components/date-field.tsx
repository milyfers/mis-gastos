import { StyleSheet, TextInput } from 'react-native';

import { Spacing, Typeface } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type DateFieldProps = {
  value: string; // "YYYY-MM-DD"
  onChange: (value: string) => void;
  max?: string;
};

/** Celular: campo de texto con formato AAAA-MM-DD (en web se usa date-field.web.tsx). */
export function DateField({ value, onChange }: DateFieldProps) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel="Fecha del gasto"
      style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
      placeholder="AAAA-MM-DD"
      placeholderTextColor={theme.textSecondary}
      keyboardType="numbers-and-punctuation"
      maxLength={10}
      value={value}
      onChangeText={onChange}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: Typeface.bodyMedium,
    outlineStyle: 'none' as never,
  },
});
