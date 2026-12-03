import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type ApiContextValue = {
  authorization: string;
  urlBase: string;
  setAuthorization: (authorization: string) => void;
  getJson: (url: string) => Promise<any>;
  postJson: (url: string, body: any) => Promise<any>;
  putJson: (url: string, body: any) => Promise<any>;
  deleteJson: (url: string) => Promise<any>;
};

const ApiContext = createContext<ApiContextValue | undefined>(undefined);

export function ApiProvider({ children }: { children: ReactNode }) {
  const [authorization, setAuthorization] = useState('');
  const urlBase = (
    process.env.EXPO_PUBLIC_API_URL || 'http://192.168.18.55:3000/api'
  ).replace(/\/+$/, '');

  const request = useCallback(async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    if (authorization)
      headers.set('Authorization', authorization);
    if (options.body)
      headers.set('Content-Type', 'application/json');

    const response = await fetch(urlBase + url, { ...options, headers });
    if (!response.ok) {
      let message = `Error en la petición: ${response.status} ${response.statusText}`;
      try {
        const payload = await response.json();
        if (payload.error)
          message = payload.error;
      } catch {
        // Keep the HTTP status message when the server has no JSON error body.
      }
      throw new Error(message);
    }

    if (response.status === 204)
      return null;
    return response.json();
  }, [authorization, urlBase]);

  const getJson = useCallback(
    (url: string) => request(url, { method: 'GET' }),
    [request]
  );
  const postJson = useCallback(
    (url: string, body: any) =>
      request(url, { method: 'POST', body: JSON.stringify(body) }),
    [request]
  );
  const putJson = useCallback(
    (url: string, body: any) =>
      request(url, { method: 'PUT', body: JSON.stringify(body) }),
    [request]
  );
  const deleteJson = useCallback(
    (url: string) => request(url, { method: 'DELETE' }),
    [request]
  );

  return (
    <ApiContext.Provider value={{
      authorization,
      urlBase,
      setAuthorization,
      getJson,
      postJson,
      putJson,
      deleteJson,
    }}>
      {children}
    </ApiContext.Provider>
  );
}

export default function useApi() {
  const context = useContext(ApiContext);
  if (!context)
    throw new Error('useApi debe usarse dentro de ApiProvider');
  return context;
}
