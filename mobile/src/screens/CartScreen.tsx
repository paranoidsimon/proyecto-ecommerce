import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import useCommerce from '@/services/useCommerce';
import useGlobal from '@/services/useGlobal';

type CartItem = {
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    active: boolean;
    imageUrl?: string;
  } | null;
};

type Cart = {
  items: CartItem[];
  total: number;
};

const money = (value: number) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
}).format(value);

export default function CartScreen() {
  const theme = useTheme();
  const { role } = useGlobal();
  const { getCart, setCartItem, removeCartItem, checkout } = useCommerce();
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    try {
      const currentCart = await getCart();
      setCart(currentCart);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el carrito');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getCart]);

  useEffect(() => {
    if (role !== 'customer')
      return;
    const timer = setTimeout(() => {
      loadCart();
    }, 0);
    return () => clearTimeout(timer);
  }, [role, loadCart]);

  async function changeQuantity(item: CartItem, quantity: number) {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      setCart(await setCartItem(item.productId, quantity));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'No se pudo actualizar la cantidad');
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(item: CartItem) {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      setCart(await removeCartItem(item.productId));
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'No se pudo quitar el producto');
    } finally {
      setBusy(false);
    }
  }

  async function placeOrder() {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const order = await checkout();
      setMessage(`Pedido ${order._id} registrado. El pago no se procesa en línea.`);
      await loadCart();
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : 'No se pudo registrar el pedido');
    } finally {
      setBusy(false);
    }
  }

  if (role !== 'customer') {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        <View style={styles.content}>
          <ThemedText type="subtitle" style={styles.title}>Tu carrito</ThemedText>
          <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText>Inicia sesión con una cuenta de cliente para comprar.</ThemedText>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <FlatList
        data={cart.items}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadCart();
            }}
            tintColor="#111"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="subtitle" style={styles.title}>Tu carrito</ThemedText>
            <ThemedText themeColor="textSecondary">Revisa tus productos antes de confirmar el pedido.</ThemedText>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#111" />
          ) : (
            <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText>{error || 'El carrito está vacío. Explora los productos para comenzar.'}</ThemedText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={[styles.item, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.itemInfo}>
              <ThemedText type="smallBold">
                {item.product?.name || 'Producto ya no disponible'}
              </ThemedText>
              {item.product ? (
                <>
                  <ThemedText type="small" themeColor="textSecondary">
                    {money(item.product.price)} · Subtotal: {money(item.product.price * item.quantity)}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {item.quantity} en el carrito
                  </ThemedText>
                </>
              ) : null}
            </View>
            <View style={styles.controls}>
              {item.product ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Disminuir cantidad"
                    disabled={busy || item.quantity <= 1}
                    onPress={() => changeQuantity(item, item.quantity - 1)}
                    style={styles.quantityButton}
                  >
                    <ThemedText type="smallBold">−</ThemedText>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar cantidad"
                    disabled={busy}
                    onPress={() => changeQuantity(item, item.quantity + 1)}
                    style={styles.quantityButton}
                  >
                    <ThemedText type="smallBold">+</ThemedText>
                  </Pressable>
                </>
              ) : null}
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => removeItem(item)}
                style={styles.removeButton}
              >
                <ThemedText style={styles.removeText}>Quitar</ThemedText>
              </Pressable>
            </View>
          </View>
        )}
        ListFooterComponent={
          cart.items.length ? (
            <View style={styles.footer}>
              <ThemedText type="subtitle">Total: {money(cart.total)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                El pedido se registrará sin realizar un cobro en línea.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                disabled={busy || cart.items.some((item) => !item.product)}
                onPress={placeOrder}
                style={styles.primaryButton}
              >
                {busy ? <ActivityIndicator color="#fff" /> : (
                  <ThemedText style={styles.primaryButtonText}>Confirmar pedido</ThemedText>
                )}
              </Pressable>
            </View>
          ) : undefined
        }
      />
      {message || error ? (
        <View style={styles.feedback}>
          <ThemedText type="small" themeColor="textSecondary">{message || error}</ThemedText>
        </View>
      ) : null}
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
  notice: { borderRadius: 12, padding: Spacing.three },
  item: {
    borderRadius: 12,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  itemInfo: { gap: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  removeButton: { marginLeft: 'auto', padding: 10 },
  removeText: { color: '#8f3030', fontWeight: '700' },
  footer: { gap: Spacing.two, paddingTop: Spacing.two },
  primaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 16,
    backgroundColor: '#111',
    borderRadius: 8,
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  feedback: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.two },
});
