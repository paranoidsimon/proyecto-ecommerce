import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useCommerce from '@/services/useCommerce';

type Product = {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  stock: number;
  active: boolean;
  imageUrl?: string;
};

export default function ProductsScreen() {
  const theme = useTheme();
  const { getProducts, getProductImageUrl } = useCommerce();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async (searchValue = '') => {
    setError('');
    try {
      setProducts(await getProducts(searchValue));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los productos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getProducts]);

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(), 0);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(search), 300);
    return () => clearTimeout(timer);
  }, [search, loadProducts]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProducts(search);
            }}
            tintColor="#f21b1b"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="subtitle" style={styles.title}>Productos</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.subtitle}>
              Catálogo disponible
            </ThemedText>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar productos"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.search,
                { color: theme.text, borderColor: theme.backgroundSelected },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#f21b1b" />
          ) : (
            <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText>{error || 'No hay productos disponibles.'}</ThemedText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            {item.imageUrl ? (
              <Image
                source={{ uri: getProductImageUrl(item.imageUrl) }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : null}
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <ThemedText type="smallBold" style={styles.productName}>{item.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.category || 'Sin categoría'}
                </ThemedText>
              </View>
              <View style={[
                styles.status,
                { backgroundColor: item.active ? '#e8f6ed' : '#f7eded' },
              ]}>
                <ThemedText style={{ color: item.active ? '#187a3f' : '#a33', fontSize: 12, fontWeight: '700' }}>
                  {item.active ? 'Disponible' : 'Inactivo'}
                </ThemedText>
              </View>
            </View>
            {item.description ? (
              <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
                {item.description}
              </ThemedText>
            ) : null}
            <View style={styles.cardFooter}>
              <ThemedText type="smallBold">${Number(item.price).toFixed(2)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Stock: {item.stock}
              </ThemedText>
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
  header: { gap: Spacing.two, marginBottom: Spacing.one },
  title: { fontSize: 34, lineHeight: 40 },
  subtitle: { marginBottom: Spacing.two },
  search: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  card: {
    borderRadius: 18,
    padding: Spacing.three,
    gap: 12,
  },
  productImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  productName: { fontSize: 17 },
  status: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  description: { lineHeight: 20 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notice: { borderRadius: 16, padding: Spacing.three },
});
