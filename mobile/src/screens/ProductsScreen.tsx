import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useCommerce from '@/services/useCommerce';
import useGlobal from '@/services/useGlobal';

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

const money = (value: number) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
}).format(value);

export default function ProductsScreen() {
  const theme = useTheme();
  const { getProducts, getProduct, getProductImageUrl, addCartItem } = useCommerce();
  const { role } = useGlobal();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailMessage, setDetailMessage] = useState('');
  const [addingProduct, setAddingProduct] = useState(false);
  const [cartFeedback, setCartFeedback] = useState<{ productId: string; message: string } | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async (searchValue = '') => {
    setError('');
    setCartFeedback(null);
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
    if (!cartFeedback)
      return;
    const timer = setTimeout(() => setCartFeedback(null), 3000);
    return () => clearTimeout(timer);
  }, [cartFeedback]);

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(search), 300);
    return () => clearTimeout(timer);
  }, [search, loadProducts]);

  useEffect(() => {
    const selectedProductId = selectedProduct?._id;
    if (!selectedProductId)
      return;
    let active = true;
    getProduct(selectedProductId)
      .then((product: Product) => {
        if (active)
          setSelectedProduct(product);
      })
      .catch((loadError: unknown) => {
        if (active)
          setDetailMessage(loadError instanceof Error ? loadError.message : 'No se pudo cargar el producto');
      })
      .finally(() => {
        if (active)
          setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getProduct, selectedProduct?._id]);

  function openProduct(product: Product) {
    setSelectedProduct(product);
    setDetailLoading(true);
    setDetailMessage('');
  }

  async function addToCart(product: Product) {
    setAddingProduct(true);
    setDetailMessage('');
    setCartFeedback(null);
    try {
      await addCartItem(product._id);
      const message = `${product.name} se agregó al carrito.`;
      setDetailMessage(message);
      setCartFeedback({ productId: product._id, message });
    } catch (addError) {
      const message = addError instanceof Error ? addError.message : 'No se pudo agregar el producto';
      setDetailMessage(message);
      setCartFeedback({ productId: product._id, message });
    } finally {
      setAddingProduct(false);
    }
  }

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
            tintColor="#111"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="subtitle" style={styles.title}>Tienda</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.subtitle}>Encuentra tus productos favoritos.</ThemedText>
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
            <ActivityIndicator size="large" color="#111" />
          ) : (
            <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText>{error || 'No hay productos disponibles.'}</ThemedText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ver ficha de ${item.name}`}
            onPress={() => openProduct(item)}
            style={[styles.card, { backgroundColor: theme.backgroundElement }]}
          >
            <View style={styles.imageFrame}>
              {item.imageUrl ? (
                <Image
                  source={{ uri: getProductImageUrl(item.imageUrl) }}
                  style={styles.productImage}
                  resizeMode="contain"
                />
              ) : (
                <ThemedText type="small" themeColor="textSecondary">Imagen no disponible</ThemedText>
              )}
            </View>
            <View style={styles.cardContent}>
              {item.category ? (
                <ThemedText type="small" themeColor="textSecondary" style={styles.category}>
                  {item.category}
                </ThemedText>
              ) : null}
              <ThemedText type="smallBold" style={styles.productName}>{item.name}</ThemedText>
              <ThemedText type="smallBold" style={[styles.price, { color: theme.text }]}>
                {money(Number(item.price))}
              </ThemedText>
              {role === 'customer' && (
                <Pressable
                  accessibilityRole="button"
                  disabled={addingProduct}
                  onPress={(event) => {
                    event.stopPropagation();
                    addToCart(item);
                  }}
                  style={styles.primaryButton}
                >
                  <ThemedText style={styles.primaryButtonText}>Agregar al carrito</ThemedText>
                </Pressable>
              )}
              {role === 'customer' && cartFeedback?.productId === item._id ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {cartFeedback.message}
                </ThemedText>
              ) : null}
            </View>
          </Pressable>
        )}
      />
      <Modal
        visible={selectedProduct !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="smallBold">Detalle del producto</ThemedText>
              <Pressable onPress={() => setSelectedProduct(null)} accessibilityRole="button" accessibilityLabel="Cerrar">
                <ThemedText style={styles.closeButton}>Cerrar</ThemedText>
              </Pressable>
            </View>
            {detailLoading ? <ActivityIndicator size="large" color="#111" /> : null}
            {selectedProduct && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailImageFrame}>
                  {selectedProduct.imageUrl ? (
                    <Image
                      source={{ uri: getProductImageUrl(selectedProduct.imageUrl) }}
                      style={styles.detailImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary">Imagen no disponible</ThemedText>
                  )}
                </View>
                <View style={styles.detailContent}>
                  {selectedProduct.category ? (
                    <ThemedText type="small" themeColor="textSecondary" style={styles.category}>
                      {selectedProduct.category}
                    </ThemedText>
                  ) : null}
                  <ThemedText type="subtitle" style={styles.detailTitle}>{selectedProduct.name}</ThemedText>
                  <ThemedText type="subtitle" style={[styles.price, { color: theme.text }]}>
                    {money(Number(selectedProduct.price))}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {selectedProduct.stock > 0 ? `${selectedProduct.stock} disponibles` : 'Sin stock'}
                  </ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.description}>
                    {selectedProduct.description || 'No hay una descripción disponible para este producto.'}
                  </ThemedText>
                  {role === 'customer' ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={addingProduct || selectedProduct.stock < 1}
                      onPress={() => addToCart(selectedProduct)}
                      style={[styles.primaryButton, selectedProduct.stock < 1 && styles.disabledButton]}
                    >
                      {addingProduct ? <ActivityIndicator color="#fff" /> : (
                        <ThemedText style={styles.primaryButtonText}>Agregar al carrito</ThemedText>
                      )}
                    </Pressable>
                  ) : !role ? (
                    <Link href="/login" asChild>
                        <Pressable style={styles.primaryButton}>
                          <ThemedText style={styles.primaryButtonText}>Iniciar sesión para comprar</ThemedText>
                        </Pressable>
                    </Link>
                  ) : null}
                  {detailMessage ? (
                    <ThemedText type="small" themeColor="textSecondary">{detailMessage}</ThemedText>
                  ) : null}
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
    overflow: 'hidden',
    borderRadius: 12,
    gap: 0,
  },
  imageFrame: {
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  productImage: { width: '100%', height: '100%' },
  cardContent: { alignItems: 'center', padding: Spacing.three, gap: 10 },
  category: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  productName: { fontSize: 17, textAlign: 'center' },
  price: { fontSize: 20 },
  description: { lineHeight: 20 },
  notice: { borderRadius: 16, padding: Spacing.three },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalCard: {
    width: '100%',
    maxHeight: '92%',
    padding: Spacing.three,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.two,
  },
  closeButton: { color: '#555', fontWeight: '700' },
  detailImageFrame: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
  },
  detailImage: { width: '100%', height: '100%' },
  detailContent: { alignItems: 'flex-start', paddingVertical: Spacing.three, gap: 12 },
  detailTitle: { fontSize: 25, lineHeight: 31 },
  primaryButton: {
    width: '100%',
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 16,
    backgroundColor: '#111',
    borderRadius: 8,
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  disabledButton: { opacity: 0.5 },
});
