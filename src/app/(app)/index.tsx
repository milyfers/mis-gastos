import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, Typeface } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { confirmAction } from '@/lib/confirm';
import { dayLabel, formatMoney, getDisplayName, getGreeting, monthName, monthRange, splitMoney } from '@/lib/format';
import { supabase } from '@/lib/supabase';

type Expense = { id: string; amount: number; category: string; note: string | null; spent_on: string };
type DayGroup = { key: string; total: number; items: Expense[] };

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();

  const today = useMemo(() => new Date(), []);
  const [period, setPeriod] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCurrentMonth = period.year === today.getFullYear() && period.month === today.getMonth();
  const name = getDisplayName(session?.user.email);

  const load = useCallback(async () => {
    const { start, end } = monthRange(period.year, period.month);
    const { data, error: loadError } = await supabase
      .from('expenses')
      .select('id, amount, category, note, spent_on')
      .gte('spent_on', start)
      .lt('spent_on', end)
      .order('spent_on', { ascending: false })
      .order('created_at', { ascending: false });

    if (loadError) {
      setError(loadError.message);
    } else {
      setError(null);
      const rows = (data ?? []) as (Omit<Expense, 'amount'> & { amount: number | string })[];
      setExpenses(rows.map((row) => ({ ...row, amount: Number(row.amount) })));
    }
    setLoaded(true);
  }, [period]);

  // Reload every time this tab is shown, so a new expense appears right away.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const { total, byCategory, days } = useMemo(() => {
    const totals = new Map<string, number>();
    const groups = new Map<string, DayGroup>();
    let sum = 0;
    for (const expense of expenses) {
      sum += expense.amount;
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
      const group = groups.get(expense.spent_on) ?? { key: expense.spent_on, total: 0, items: [] };
      group.total += expense.amount;
      group.items.push(expense);
      groups.set(expense.spent_on, group);
    }
    return {
      total: sum,
      byCategory: CATEGORIES.map((category) => ({ category, total: totals.get(category.id) ?? 0 }))
        .filter((entry) => entry.total > 0)
        .sort((a, b) => b.total - a.total),
      days: Array.from(groups.values()),
    };
  }, [expenses]);

  function changeMonth(step: number) {
    setLoaded(false);
    setPeriod((current) => {
      const date = new Date(current.year, current.month + step, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }

  async function deleteExpense(expense: Expense) {
    const label = expense.note || getCategory(expense.category).label;
    const ok = await confirmAction(
      '¿Seguro que deseas borrarlo?',
      `Se eliminará "${label}" por ${formatMoney(expense.amount)}. Esta acción no se puede deshacer.`,
    );
    if (!ok) return;
    const id = expense.id;
    const { error: deleteError } = await supabase.from('expenses').delete().eq('id', id);
    if (deleteError) setError(deleteError.message);
    else setExpenses((current) => current.filter((expense) => expense.id !== id));
  }

  const money = splitMoney(total);
  const paddingTop = Platform.OS === 'web' ? Spacing.four : insets.top + Spacing.three;

  const header = (
    <View style={[styles.column, { paddingTop }]}>
      <View style={styles.topBlock}>
        <ThemedText style={styles.greeting}>
          {getGreeting()}
          {name ? `, ${name}` : ''}
        </ThemedText>

        <View style={[styles.monthSwitch, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
          <Pressable accessibilityLabel="Mes anterior" hitSlop={8} onPress={() => changeMonth(-1)}>
            <ThemedText style={styles.arrow}>‹</ThemedText>
          </Pressable>
          <ThemedText type="smallBold" style={styles.monthLabel}>
            {monthName(period.month)} {period.year}
          </ThemedText>
          <Pressable
            accessibilityLabel="Mes siguiente"
            disabled={isCurrentMonth}
            hitSlop={8}
            onPress={() => changeMonth(1)}>
            <ThemedText style={[styles.arrow, isCurrentMonth && { opacity: 0.25 }]}>›</ThemedText>
          </Pressable>
        </View>
      </View>

      <View>
        <ThemedText type="small" themeColor="textSecondary">
          Gastado en {monthName(period.month)}
        </ThemedText>
        <ThemedText type="display" style={styles.total}>
          {money.whole}
          <ThemedText style={styles.cents}>.{money.cents}</ThemedText>
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {expenses.length === 1 ? '1 gasto' : `${expenses.length} gastos`}
        </ThemedText>
      </View>

      <View style={[styles.bar, { borderColor: theme.border, backgroundColor: theme.backgroundSelected }]}>
        {byCategory.map(({ category, total: categoryTotal }, index) => (
          <View
            key={category.id}
            style={{
              flex: categoryTotal,
              backgroundColor: category.color,
              borderLeftWidth: index === 0 ? 0 : 2,
              borderLeftColor: theme.border,
            }}
          />
        ))}
      </View>

      {byCategory.length > 0 && (
        <Card style={styles.legend}>
          {byCategory.map(({ category, total: categoryTotal }) => (
            <View key={category.id} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: category.color, borderColor: theme.border }]} />
              <ThemedText style={styles.legendName}>{category.label}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {Math.round((categoryTotal / total) * 100)}%
              </ThemedText>
              <ThemedText style={styles.legendAmount}>{formatMoney(categoryTotal)}</ThemedText>
            </View>
          ))}
        </Card>
      )}

      {error && (
        <ThemedText type="small" style={{ color: theme.danger }}>
          {error}
        </ThemedText>
      )}

      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Movimientos
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={days}
        keyExtractor={(day) => day.key}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.four }}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.column}>
              <ThemedText themeColor="textSecondary">
                {isCurrentMonth
                  ? 'Todavía no hay gastos este mes. Toca Agregar para anotar el primero.'
                  : 'No hay gastos en este mes.'}
              </ThemedText>
            </View>
          ) : null
        }
        renderItem={({ item: day }) => (
          <View style={styles.column}>
            <View style={styles.dayHeader}>
              <ThemedText type="smallBold">{dayLabel(day.key)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatMoney(day.total)}
              </ThemedText>
            </View>
            <Card style={styles.dayCard}>
              {day.items.map((expense, index) => {
                const category = getCategory(expense.category);
                return (
                  <View
                    key={expense.id}
                    style={[
                      styles.row,
                      index > 0 && { borderTopWidth: 1, borderTopColor: theme.backgroundSelected },
                    ]}>
                    <View style={[styles.tile, { backgroundColor: category.color, borderColor: theme.border }]}>
                      <ThemedText style={styles.tileLetter}>{category.label.charAt(0)}</ThemedText>
                    </View>
                    <View style={styles.rowBody}>
                      <ThemedText style={styles.rowTitle} numberOfLines={1}>
                        {expense.note || category.label}
                      </ThemedText>
                      {expense.note ? (
                        <ThemedText type="small" themeColor="textSecondary">
                          {category.label}
                        </ThemedText>
                      ) : null}
                    </View>
                    <View style={styles.rowEnd}>
                      <ThemedText style={styles.rowAmount}>{formatMoney(expense.amount)}</ThemedText>
                      <View style={styles.actions}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Editar gasto de ${formatMoney(expense.amount)}`}
                          hitSlop={8}
                          onPress={() => router.push({ pathname: '/edit', params: { id: expense.id } })}>
                          <ThemedText type="small" themeColor="textSecondary">
                            Editar
                          </ThemedText>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Borrar gasto de ${formatMoney(expense.amount)}`}
                          hitSlop={8}
                          onPress={() => deleteExpense(expense)}>
                          <ThemedText type="small" style={{ color: theme.danger }}>
                            Borrar
                          </ThemedText>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })}
            </Card>
          </View>
        )}
      />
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
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  topBlock: { gap: Spacing.two, alignItems: 'flex-start' },
  greeting: { fontFamily: Typeface.bodyBold, fontSize: 18 },
  monthSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  arrow: { fontFamily: Typeface.bodyBold, fontSize: 26, lineHeight: 26 },
  monthLabel: { textTransform: 'capitalize', minWidth: 110, textAlign: 'center' },
  total: { fontSize: 72, lineHeight: 80, paddingVertical: 2 },
  cents: { fontFamily: Typeface.display, fontSize: 28, lineHeight: 28 },
  bar: { flexDirection: 'row', height: 30, borderWidth: 2, borderRadius: 10, overflow: 'hidden', marginRight: 4 },
  legend: { gap: Spacing.two },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  dot: { width: 16, height: 16, borderRadius: 5, borderWidth: 2 },
  legendName: { flex: 1, fontFamily: Typeface.bodyMedium },
  legendAmount: { fontFamily: Typeface.bodyBold, minWidth: 96, textAlign: 'right' },
  sectionTitle: { marginTop: Spacing.two },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  dayCard: { paddingVertical: Spacing.one, paddingHorizontal: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: 12 },
  tile: { width: 38, height: 38, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tileLetter: { fontFamily: Typeface.display, fontSize: 18, color: '#25103B' },
  rowBody: { flex: 1 },
  rowTitle: { fontFamily: Typeface.bodyBold },
  rowEnd: { alignItems: 'flex-end', gap: 2 },
  actions: { flexDirection: 'row', gap: Spacing.three },
  rowAmount: { fontFamily: Typeface.bodyBold },
});
