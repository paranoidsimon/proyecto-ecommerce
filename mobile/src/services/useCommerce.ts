import useApi from './useApi';
import { useCallback } from 'react';

export default function useCommerce() {
  const api = useApi();
  const getJson = api.getJson;
  const postJson = api.postJson;
  const putJson = api.putJson;
  const deleteJson = api.deleteJson;
  const getProducts = useCallback((search = '') => {
      const query = search ? `?search=${encodeURIComponent(search)}` : '';
      return getJson(`/products${query}`);
  }, [getJson]);
  const getProduct = useCallback(
    (id: string) => getJson(`/products/${encodeURIComponent(id)}`),
    [getJson]
  );
  const getCart = useCallback(() => getJson('/cart'), [getJson]);
  const addCartItem = useCallback(
    (id: string) => postJson(`/cart/${encodeURIComponent(id)}`, {}),
    [postJson]
  );
  const setCartItem = useCallback(
    (id: string, quantity: number) =>
      putJson(`/cart/${encodeURIComponent(id)}`, { quantity }),
    [putJson]
  );
  const removeCartItem = useCallback(
    (id: string) => deleteJson(`/cart/${encodeURIComponent(id)}`),
    [deleteJson]
  );
  const checkout = useCallback(() => postJson('/checkout', {}), [postJson]);
  const getProductImageUrl = useCallback((imageUrl: string) => {
    const apiOrigin = new URL(api.urlBase).origin;
    const image = new URL(imageUrl, apiOrigin);
    if (image.pathname.startsWith('/uploads/products/'))
      return new URL(image.pathname + image.search + image.hash, apiOrigin).toString();
    return image.toString();
  }, [api.urlBase]);

  return {
    getProducts,
    getProduct,
    getProductImageUrl,
    addCartItem,
    getCart,
    setCartItem,
    removeCartItem,
    checkout,
  };
}
