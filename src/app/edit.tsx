import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { ExpenseForm, type ExpenseValues } from '@/components/expense-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

type Expense = { amount: number; category: string; note: string | null; spent_on: string };

export default function EditExpenseScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [expense, setExpense] = useState<Expense | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  useEffect(() => {
    let active = true;
    supabase
      .from('expenses')
      .select('amount, category, note, spent_on')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setLoadError(error.message);
        else if (!data) setLoadError('No se encontró ese gasto.');
        else setExpense({ ...data, amount: Number(data.amount) });
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function update(values: ExpenseValues) {
    const { data, error } = await supabase.from('expenses').update(values).eq('id', id).select('id');
    if (error) return error.message;
    if (!data || data.length === 0) {
      return 'No se pudo guardar. Revisa que la política de UPDATE exista en Supabase.';
    }
    goBack();
    return null;
  }

  if (loadError) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={{ color: theme.danger }}>{loadError}</ThemedText>
        <Button label="Volver" variant="outline" onPress={goBack} />
      </ThemedView>
    );
  }

  if (!expense) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator color={theme.text} />
      </ThemedView>
    );
  }

  return (
    <ExpenseForm title="Editar gasto" submitLabel="Guardar cambios" initial={expense} onSubmit={update} onCancel={goBack} />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
});
