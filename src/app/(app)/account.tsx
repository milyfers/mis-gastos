import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, Typeface } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { getDisplayName } from '@/lib/format';

export default function AccountScreen() {
  const { session, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const email = session?.user.email ?? '';
  const paddingTop = Platform.OS === 'web' ? Spacing.four : insets.top + Spacing.three;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.four }}>
        <View style={[styles.column, { paddingTop }]}>
          <ThemedText type="title">{getDisplayName(email) || 'Tu cuenta'}</ThemedText>

          <Card style={styles.card}>
            <ThemedText type="small" themeColor="textSecondary">
              Correo
            </ThemedText>
            <ThemedText style={styles.email}>{email}</ThemedText>
          </Card>

          <Button label="Cerrar sesión" variant="outline" onPress={signOut} />
        </View>
      </ScrollView>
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
  card: { gap: 2 },
  email: { fontFamily: Typeface.bodyBold },
});
