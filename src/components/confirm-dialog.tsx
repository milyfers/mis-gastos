import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, Typeface } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { registerConfirmHost, type ConfirmRequest } from '@/lib/confirm';

/** Ventana de confirmación con el diseño de la app. Se monta una sola vez en el layout raíz. */
export function ConfirmHost() {
  const theme = useTheme();
  const scheme = useColorScheme();
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const current = useRef<ConfirmRequest | null>(null);

  useEffect(
    () =>
      registerConfirmHost((next) => {
        current.current?.resolve(false); // si había otra abierta, se cancela
        current.current = next;
        setRequest(next);
      }),
    [],
  );

  function close(ok: boolean) {
    current.current?.resolve(ok);
    current.current = null;
    setRequest(null);
  }

  const dangerText = scheme === 'dark' ? '#25103B' : '#FFFFFF';

  return (
    <Modal visible={request !== null} transparent animationType="fade" onRequestClose={() => close(false)}>
      <Pressable accessibilityLabel="Cerrar" style={styles.overlay} onPress={() => close(false)}>
        {/* Pressable interno: evita que tocar la tarjeta cierre la ventana */}
        <Pressable
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              boxShadow: `5px 5px 0px ${theme.border}`,
            },
          ]}>
          <ThemedText type="subtitle">{request?.title}</ThemedText>
          <ThemedText themeColor="textSecondary">{request?.message}</ThemedText>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => close(false)}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
              ]}>
              <ThemedText style={styles.label}>Cancelar</ThemedText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => close(true)}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.danger, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
              ]}>
              <ThemedText style={[styles.label, { color: dangerText }]}>{request?.confirmLabel}</ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 10, 35, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.three,
    marginRight: 5,
    marginBottom: 5,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.two, marginTop: Spacing.two },
  button: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  label: { fontFamily: Typeface.bodyBold, fontSize: 15 },
});
