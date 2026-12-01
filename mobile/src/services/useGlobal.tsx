import { createContext, useContext, useState, type ReactNode } from 'react';

type GlobalContextValue = {
  username: string | null;
  displayName: string | null;
  role: string | null;
  setSession: (session: {
    username?: string;
    displayName?: string;
    role?: string;
  } | null) => void;
};

const GlobalContext = createContext<GlobalContextValue | undefined>(undefined);

export function GlobalProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  function setSession(session: { username?: string; displayName?: string; role?: string } | null) {
    setUsername(session?.username ?? null);
    setDisplayName(session?.displayName ?? null);
    setRole(session?.role ?? null);
  }

  return (
    <GlobalContext.Provider value={{ username, displayName, role, setSession }}>
      {children}
    </GlobalContext.Provider>
  );
}

export default function useGlobal() {
  const context = useContext(GlobalContext);
  if (!context)
    throw new Error('useGlobal debe usarse dentro de GlobalProvider');
  return context;
}
