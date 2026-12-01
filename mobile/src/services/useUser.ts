import useApi from './useApi';
import { useCallback } from 'react';

export default function useUser() {
  const api = useApi();
  const getJson = api.getJson;
  const getUsers = useCallback(() => getJson('/users'), [getJson]);
  return { getUsers };
}
