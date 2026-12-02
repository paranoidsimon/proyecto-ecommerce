import useApi from './useApi';
import { useCallback } from 'react';

export default function useCommerce() {
  const api = useApi();

  const getJson = api.getJson;
  const getProducts = useCallback((search = '') => {
      const query = search ? `?search=${encodeURIComponent(search)}` : '';
      return getJson(`/products${query}`);
  }, [getJson]);
  const getProductImageUrl = useCallback((imageUrl: string) => {
    const apiOrigin = new URL(api.urlBase).origin;
    const image = new URL(imageUrl, apiOrigin);
    if (image.pathname.startsWith('/uploads/products/'))
      return new URL(image.pathname + image.search + image.hash, apiOrigin).toString();
    return image.toString();
  }, [api.urlBase]);

  return { getProducts, getProductImageUrl };
}
