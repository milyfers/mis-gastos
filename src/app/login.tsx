import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing, Typeface } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES } from '@/lib/categories';
import { isSupabaseConfigured } from '@/lib/supabase';

type FieldProps = React.ComponentProps<typeof TextInput> & { label: string };

function Field({ label, ...inputProps }: FieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.backgroundElement,
            color: theme.text,
            borderColor: theme.border,
            boxShadow: focused ? `4px 4px 0px ${theme.accent}` : '0px 0px 0px transparent',
          },
        ]}
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...inputProps}
      />
    </View>
  );
}

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isSignIn = mode === 'signIn';

  async function handleSubmit() {
    if (!email.trim() || !password) {
      setMessage('Escribe tu correo y tu contraseña.');
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = isSignIn ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
    setBusy(false);

    if (result.error) setMessage(result.error);
    else if (result.needsConfirmation)
      setMessage('Cuenta creada. Abre el enlace que te enviamos por correo y luego inicia sesión.');
    // On success the session changes and the router moves to the app by itself.
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.five }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.column}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../public/images/icon-192-new.png')}
              style={[styles.logo, { borderColor: theme.border }]}
            />
            <ThemedText style={styles.brandName}>Mis Gastos</ThemedText>
          </View>

          <View style={styles.swatches}>
            {CATEGORIES.map((category) => (
              <View
                key={category.id}
                style={[styles.swatch, { backgroundColor: category.color, borderColor: theme.border }]}
              />
            ))}
          </View>

          <ThemedText type="title">¿A dónde se fue tu dinero este mes?</ThemedText>
          <ThemedText themeColor="textSecondary">
            Anota cada gasto en segundos y mira en qué se va tu dinero.
          </ThemedText>

          <View style={styles.form}>
            {!isSupabaseConfigured && (
              <ThemedText type="small" style={{ color: theme.danger }}>
                Falta configurar Supabase. Revisa el archivo .env
              </ThemedText>
            )}

            <Field
              label="Correo"
              placeholder="nombre@correo.com"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Field
              label="Contraseña"
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={handleSubmit}
            />

            {message && (
              <ThemedText type="small" style={{ color: theme.danger }}>
                {message}
              </ThemedText>
            )}

            <Button label={isSignIn ? 'Entrar' : 'Crear cuenta'} busy={busy} onPress={handleSubmit} />

            <Pressable
              onPress={() => {
                setMode(isSignIn ? 'signUp' : 'signIn');
                setMessage(null);
              }}>
              <ThemedText type="link" style={styles.switchText}>
                {isSignIn ? '¿Primera vez? Crea tu cuenta' : '¿Ya tienes cuenta? Inicia sesión'}
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.four },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: Spacing.three },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  logo: { width: 40, height: 40, borderRadius: 10, borderWidth: 2 },
  brandName: { fontFamily: Typeface.bodyBold, fontSize: 18 },
  swatches: { flexDirection: 'row', gap: 6, marginTop: Spacing.three },
  swatch: { width: 28, height: 12, borderRadius: 6, borderWidth: 2 },
  form: { gap: Spacing.three, marginTop: Spacing.three },
  field: { gap: Spacing.one },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: Typeface.bodyMedium,
    outlineStyle: 'none' as never,
  },
  switchText: { textAlign: 'center' },
});
