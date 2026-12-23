import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AuthSession } from "@/types/auth";
import { clearStoredSession, getStoredSession } from "@/services/auth/authService";

type AuthContextValue = {
  session: AuthSession | null;
  isHydrating: boolean;
  setSession: (session: AuthSession | null) => void;
  signOut: () => Promise<void>;
  refreshSessionFromStorage: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  const refreshSessionFromStorage = useCallback(async () => {
    const stored = await getStoredSession();
    setSessionState(stored);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refreshSessionFromStorage();
      } finally {
        setIsHydrating(false);
      }
    })();
  }, [refreshSessionFromStorage]);

  const setSession = useCallback((next: AuthSession | null) => {
    setSessionState(next);
  }, []);

  const signOut = useCallback(async () => {
    await clearStoredSession();
    setSessionState(null);
  }, []);

  const value = useMemo(
    () => ({ session, isHydrating, setSession, signOut, refreshSessionFromStorage }),
    [session, isHydrating, setSession, signOut, refreshSessionFromStorage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
