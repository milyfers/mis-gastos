import { createElement } from 'react';

import { Typeface } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

type DateFieldProps = {
  value: string; // "YYYY-MM-DD"
  onChange: (value: string) => void;
  max?: string;
};

/** Web: calendario nativo del navegador (<input type="date">). */
export function DateField({ value, onChange, max }: DateFieldProps) {
  const theme = useTheme();
  const scheme = useColorScheme();

  return createElement('input', {
    type: 'date',
    value,
    max,
    'aria-label': 'Fecha del gasto',
    onChange: (event: { target: { value: string } }) => {
      if (event.target.value) onChange(event.target.value);
    },
    style: {
      boxSizing: 'border-box',
      width: '100%',
      border: `2px solid ${theme.border}`,
      borderRadius: 12,
      padding: '13px 16px',
      fontSize: 16,
      fontFamily: Typeface.bodyMedium,
      backgroundColor: theme.backgroundElement,
      color: theme.text,
      colorScheme: scheme === 'dark' ? 'dark' : 'light',
      outline: 'none',
    },
  });
}
