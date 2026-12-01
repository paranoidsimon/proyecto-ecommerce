import useApi from './useApi';
import { useCallback } from 'react';

export default function useCommerce() {
  const api = useApi();

  const getJson = api.getJson;
  const getProducts = useCallback((search = '') => {
      const query = search ? `?search=${encodeURIComponent(search)}` : '';
      return getJson(`/products${query}`);
  }, [getJson]);

  return { getProducts };
}
