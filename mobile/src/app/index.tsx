import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useGlobal from '@/services/useGlobal';

export default function HomeScreen() {
  const theme = useTheme();
  const { role } = useGlobal();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <ThemedText type="title" style={styles.heroTitle}>Tienda</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.heroCopy}>
            Encuentra tus productos favoritos.
          </ThemedText>
        </View>

        <View style={styles.grid}>
          <Link href="/products" asChild>
            <Pressable style={StyleSheet.flatten([styles.actionCard, { backgroundColor: theme.backgroundElement }])}>
              <ThemedText type="subtitle">Productos</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Explora el catálogo y descubre lo que buscas.
              </ThemedText>
            </Pressable>
          </Link>

          <Link href="/cart" asChild>
            <Pressable style={StyleSheet.flatten([styles.actionCard, { backgroundColor: theme.backgroundElement }])}>
              <ThemedText type="subtitle">Tu carrito</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Revisa tus productos y confirma tu pedido.
              </ThemedText>
            </Pressable>
          </Link>

          {role === 'admin' && (
            <Link href="/users" asChild>
              <Pressable style={StyleSheet.flatten([styles.actionCard, { backgroundColor: theme.backgroundElement }])}>
                <ThemedText type="subtitle">Usuarios</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Consulta las cuentas registradas.
                </ThemedText>
              </Pressable>
            </Link>
          )}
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
  hero: { gap: Spacing.two, paddingVertical: Spacing.four },
  heroTitle: { fontSize: 38, lineHeight: 44 },
  heroCopy: { maxWidth: 520 },
  grid: { gap: Spacing.three },
  actionCard: { borderRadius: 12, padding: Spacing.four, gap: 8 },
});
