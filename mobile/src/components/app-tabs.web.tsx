import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useGlobal from '@/services/useGlobal';
import { ThemedText } from './themed-text';

export default function AppTabs() {
  const pathname = usePathname();
  const theme = useTheme();
  const { role } = useGlobal();
  const tabs = [
    { name: 'Inicio', href: '/' },
    { name: 'Productos', href: '/products' },
    { name: 'Carrito', href: '/cart' },
    { name: 'Usuarios', href: '/users', adminOnly: true },
    { name: 'Cuenta', href: '/login' },
  ] as const;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.inner}>
        {tabs.filter((tab) => !('adminOnly' in tab) || role === 'admin').map((tab) => {
          const active = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href);
          return (
            <Link href={tab.href} asChild key={tab.href}>
              <Pressable style={StyleSheet.flatten([styles.tab, active && styles.activeTab])}>
                <ThemedText
                  type="smallBold"
                  themeColor={active ? 'text' : 'textSecondary'}>
                  {tab.name}
                </ThemedText>
              </Pressable>
            </Link>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: BottomTabInset,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    height: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.two,
  },
  tab: {
    minHeight: 40,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  activeTab: {
    backgroundColor: '#f0f0f3',
  },
});
