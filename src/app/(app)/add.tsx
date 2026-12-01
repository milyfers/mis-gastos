import { useRouter } from 'expo-router';

import { ExpenseForm, type ExpenseValues } from '@/components/expense-form';
import { BottomTabInset } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function AddExpenseScreen() {
  const router = useRouter();

  async function create(values: ExpenseValues) {
    // user_id lo llena la base de datos (default auth.uid())
    const { error } = await supabase.from('expenses').insert(values);
    if (error) return error.message;
    router.navigate('/');
    return null;
  }

  return <ExpenseForm title="Nuevo gasto" submitLabel="Guardar gasto" onSubmit={create} bottomInset={BottomTabInset} />;
}
