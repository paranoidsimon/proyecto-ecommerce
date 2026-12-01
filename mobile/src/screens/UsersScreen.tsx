import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useGlobal from '@/services/useGlobal';
import useUser from '@/services/useUser';

type User = {
  username: string;
  displayName: string;
  email: string;
  role: string;
};

export default function UsersScreen() {
  const theme = useTheme();
  const { role } = useGlobal();
  const { getUsers } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setError('');
    try {
      setUsers(await getUsers());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getUsers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (role === 'admin')
        loadUsers();
      else {
        setLoading(false);
        setUsers([]);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [role, loadUsers]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <FlatList
        data={role === 'admin' ? users : []}
        keyExtractor={(item) => item.username}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadUsers();
            }}
            tintColor="#f21b1b"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="subtitle" style={styles.title}>Usuarios</ThemedText>
            <ThemedText themeColor="textSecondary">Consulta de cuentas registradas</ThemedText>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#f21b1b" />
          ) : (
            <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">
                {role === 'admin' ? (error || 'No hay usuarios registrados.') : 'Inicia sesión como administrador'}
              </ThemedText>
              {role !== 'admin' && (
                <ThemedText type="small" themeColor="textSecondary">
                  Esta sección solo muestra información y requiere permisos de administrador.
                </ThemedText>
              )}
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.avatar}>
              <ThemedText style={styles.avatarText}>
                {(item.displayName || item.username).charAt(0).toUpperCase()}
              </ThemedText>
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <ThemedText type="smallBold">{item.displayName || item.username}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">@{item.username}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{item.email}</ThemedText>
            </View>
            <View style={styles.roleBadge}>
              <ThemedText style={styles.roleText}>{item.role}</ThemedText>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.three,
  },
  header: { gap: Spacing.one, marginBottom: Spacing.one },
  title: { fontSize: 34, lineHeight: 40, marginBottom: 6 },
  card: { borderRadius: 18, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  roleBadge: { borderWidth: 1, borderColor: '#e8e8e8', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5, backgroundColor: '#fff' },
  roleText: { color: '#111', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  notice: { borderRadius: 16, padding: Spacing.three, gap: 6 },
});
