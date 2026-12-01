import useApi from './useApi';
import { useCallback } from 'react';

export default function useLogin() {
  const api = useApi();
  const postJson = api.postJson;
  const login = useCallback((data: { username: string; password: string }) =>
    postJson('/login', data), [postJson]);
  return { login };
}
