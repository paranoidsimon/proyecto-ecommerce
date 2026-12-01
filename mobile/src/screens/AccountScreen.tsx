import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useApi from '@/services/useApi';
import useGlobal from '@/services/useGlobal';
import useLogin from '@/services/useLogin';

export default function AccountScreen() {
  const theme = useTheme();
  const { setAuthorization } = useApi();
  const { username, role, setSession } = useGlobal();
  const { login } = useLogin();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function submit() {
    setLoading(true);
    setMessage('');
    try {
      const session = await login(form);
      setAuthorization('Bearer ' + session.authorizationToken);
      setSession({
        username: session.username,
        displayName: session.displayName || session.username,
        role: session.role,
      });
      setMessage('Sesion iniciada correctamente.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo iniciar sesion.');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setAuthorization('');
    setSession(null);
    setMessage('Sesion cerrada.');
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <ThemedText type="subtitle" style={styles.title}>Cuenta</ThemedText>
        {username ? (
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="small" themeColor="textSecondary">Sesion activa</ThemedText>
            <ThemedText type="smallBold">{username}</ThemedText>
            {role && <ThemedText type="small" themeColor="textSecondary">{role}</ThemedText>}
            <Pressable style={styles.secondaryButton} onPress={logout}>
              <ThemedText style={styles.secondaryButtonText}>Cerrar sesion</ThemedText>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <TextInput
              value={form.username}
              onChangeText={(username) => setForm((current) => ({ ...current, username }))}
              placeholder="Nombre de usuario"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
            <TextInput
              value={form.password}
              onChangeText={(password) => setForm((current) => ({ ...current, password }))}
              placeholder="Contrasena"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
            <Pressable style={styles.primaryButton} onPress={submit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : (
                <ThemedText style={styles.primaryButtonText}>Iniciar sesion</ThemedText>
              )}
            </Pressable>
          </View>
        )}
        {message ? (
          <ThemedText type="small" themeColor="textSecondary" style={styles.message}>
            {message}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.three,
  },
  title: { fontSize: 34, lineHeight: 40, marginBottom: 6 },
  card: { borderRadius: 18, padding: Spacing.three, gap: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  primaryButton: { minHeight: 48, borderRadius: 12, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  secondaryButton: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: '#c8c8c8', alignItems: 'center', justifyContent: 'center' },
  secondaryButtonText: { color: '#111', fontWeight: '700' },
  message: { textAlign: 'center' },
});
