import { StyleSheet, View, type ViewProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** White block with a plum outline and a hard offset shadow. */
export function Card({ style, ...rest }: ViewProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          boxShadow: `4px 4px 0px ${theme.border}`,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderRadius: 14,
    padding: Spacing.three,
    // Leaves room for the 4px shadow so the card lines up with the rest of the column.
    marginRight: 4,
    marginBottom: 4,
  },
});
