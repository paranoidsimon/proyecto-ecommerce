import { Link } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useGlobal from '@/services/useGlobal';

export default function HomeScreen() {
  const theme = useTheme();
  const { username, role } = useGlobal();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>CATALOGO</ThemedText>
          </View>
          <ThemedText type="title" style={styles.heroTitle}>Tudda Market</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.heroCopy}>
            Consulta productos y usuarios desde una experiencia movil clara y rapida.
          </ThemedText>
        </View>

        {username && (
          <View style={[styles.sessionCard, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="small" themeColor="textSecondary">Sesion activa</ThemedText>
            <ThemedText type="smallBold">{username}</ThemedText>
            {role && <ThemedText type="small" themeColor="textSecondary">{role}</ThemedText>}
          </View>
        )}

        <View style={styles.grid}>
          <Link href="/products" asChild>
            <Pressable style={StyleSheet.flatten([styles.actionCard, { backgroundColor: theme.backgroundElement }])}>
              <ThemedText type="subtitle" style={styles.cardNumber}>01</ThemedText>
              <ThemedText type="smallBold">Explorar productos</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Precios, categoria y disponibilidad
              </ThemedText>
            </Pressable>
          </Link>

          <Link href="/users" asChild>
            <Pressable style={StyleSheet.flatten([styles.actionCard, { backgroundColor: theme.backgroundElement }])}>
              <ThemedText type="subtitle" style={styles.cardNumber}>02</ThemedText>
              <ThemedText type="smallBold">Ver usuarios</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Informacion disponible para administradores
              </ThemedText>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.three,
  },
  hero: { gap: Spacing.four, paddingVertical: Spacing.four },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f21b1b',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: { fontSize: Platform.OS === 'web' ? 64 : 44 },
  heroCopy: { maxWidth: 520 },
  sessionCard: { borderRadius: 16, padding: Spacing.three, gap: 4 },
  grid: { gap: Spacing.three },
  actionCard: { borderRadius: 18, padding: Spacing.four, gap: 6 },
  cardNumber: { color: '#f21b1b' },
});
