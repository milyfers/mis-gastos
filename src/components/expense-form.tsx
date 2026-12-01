import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing, Typeface } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, type CategoryId } from '@/lib/categories';
import { daysAgo, isValidDateKey } from '@/lib/format';

export type ExpenseValues = {
  amount: number;
  category: CategoryId;
  note: string | null;
  spent_on: string;
};

type ExpenseFormProps = {
  title: string;
  submitLabel: string;
  /** Si viene, el formulario edita ese gasto; si no, es uno nuevo. */
  initial?: { amount: number; category: string; note: string | null; spent_on: string };
  /** Debe devolver un mensaje de error, o null si todo salió bien. */
  onSubmit: (values: ExpenseValues) => Promise<string | null>;
  onCancel?: () => void;
  bottomInset?: number;
};

const QUICK_DAYS = [
  { label: 'Hoy', offset: 0 },
  { label: 'Ayer', offset: 1 },
  { label: 'Hace 2 días', offset: 2 },
];

export function ExpenseForm({ title, submitLabel, initial, onSubmit, onCancel, bottomInset = 0 }: ExpenseFormProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [category, setCategory] = useState<CategoryId>((initial?.category as CategoryId) ?? 'comida');
  const [note, setNote] = useState(initial?.note ?? '');
  const [date, setDate] = useState(initial?.spent_on ?? daysAgo(0));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = daysAgo(0);

  async function save() {
    const value = Number.parseFloat(amount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Escribe un monto mayor a 0.');
      return;
    }
    if (value >= 1_000_000_000) {
      setError('Ese monto es demasiado grande.');
      return;
    }
    if (!isValidDateKey(date)) {
      setError('La fecha no es válida. Usa el formato AAAA-MM-DD.');
      return;
    }
    if (date > today) {
      setError('La fecha no puede ser futura.');
      return;
    }

    setBusy(true);
    setError(null);
    const message = await onSubmit({
      amount: Math.round(value * 100) / 100,
      category,
      note: note.trim() || null,
      spent_on: date,
    });
    setBusy(false);

    if (message) {
      setError(message);
      return;
    }
    if (!initial) {
      setAmount('');
      setNote('');
      setDate(daysAgo(0));
    }
  }

  const paddingTop = Platform.OS === 'web' ? Spacing.four : insets.top + Spacing.three;

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: bottomInset + Spacing.four }}>
          <View style={[styles.column, { paddingTop }]}>
            <ThemedText type="title">{title}</ThemedText>

            <Card style={styles.amountCard}>
              <ThemedText type="small" themeColor="textSecondary">
                ¿Cuánto fue?
              </ThemedText>
              <View style={styles.amountRow}>
                <ThemedText style={styles.currency}>$</ThemedText>
                <TextInput
                  accessibilityLabel="Monto del gasto"
                  style={[styles.amountInput, { color: theme.text }]}
                  placeholder="0.00"
                  placeholderTextColor={theme.backgroundSelected}
                  keyboardType="decimal-pad"
                  value={amount}
                  onChangeText={(text) => setAmount(text.replace(/[^0-9.,]/g, ''))}
                />
              </View>
            </Card>

            <View style={styles.group}>
              <ThemedText type="smallBold">Categoría</ThemedText>
              <View style={styles.chips}>
                {CATEGORIES.map((item) => {
                  const selected = item.id === category;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setCategory(item.id)}
                      style={[
                        styles.chip,
                        {
                          borderColor: theme.border,
                          backgroundColor: selected ? item.color : theme.backgroundElement,
                          boxShadow: selected ? `3px 3px 0px ${theme.border}` : '0px 0px 0px transparent',
                        },
                      ]}>
                      <View style={[styles.chipDot, { backgroundColor: item.color, borderColor: theme.border }]} />
                      <ThemedText style={[styles.chipLabel, selected && { color: '#25103B' }]}>
                        {item.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.group}>
              <ThemedText type="smallBold">¿Cuándo?</ThemedText>
              <View style={styles.chips}>
                {QUICK_DAYS.map((option) => {
                  const selected = daysAgo(option.offset) === date;
                  return (
                    <Pressable
                      key={option.label}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setDate(daysAgo(option.offset))}
                      style={[
                        styles.chip,
                        {
                          borderColor: theme.border,
                          backgroundColor: selected ? theme.accent : theme.backgroundElement,
                          boxShadow: selected ? `3px 3px 0px ${theme.border}` : '0px 0px 0px transparent',
                        },
                      ]}>
                      <ThemedText style={[styles.chipLabel, selected && { color: theme.onAccent }]}>
                        {option.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                O elige otra fecha:
              </ThemedText>
              <DateField value={date} onChange={setDate} max={today} />
            </View>

            <View style={styles.group}>
              <ThemedText type="smallBold">Nota (opcional)</ThemedText>
              <TextInput
                style={[
                  styles.noteInput,
                  { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border },
                ]}
                placeholder="¿En qué fue?"
                placeholderTextColor={theme.textSecondary}
                value={note}
                onChangeText={setNote}
                onSubmitEditing={save}
                returnKeyType="done"
              />
            </View>

            {error && (
              <ThemedText type="small" style={{ color: theme.danger }}>
                {error}
              </ThemedText>
            )}

            <Button label={submitLabel} variant="accent" busy={busy} onPress={save} />
            {onCancel && <Button label="Cancelar" variant="outline" disabled={busy} onPress={onCancel} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  column: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.four,
  },
  amountCard: { gap: Spacing.one },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  currency: { fontFamily: Typeface.displayBlack, fontSize: 48, lineHeight: 56 },
  amountInput: {
    flex: 1,
    fontFamily: Typeface.displayBlack,
    fontSize: 56,
    paddingVertical: 0,
    outlineStyle: 'none' as never,
  },
  group: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  chipLabel: { fontFamily: Typeface.bodyBold, fontSize: 14 },
  noteInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: Typeface.bodyMedium,
    outlineStyle: 'none' as never,
  },
});
