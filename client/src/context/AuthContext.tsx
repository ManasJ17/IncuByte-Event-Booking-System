import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { api, tokenKey } from '../services/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  organizerLogin: (email: string, password: string) => Promise<void>;
  syncProfile: (profile: Pick<User, 'name' | 'phone'>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('gather_user');
    if (!saved) return null;
    try { return JSON.parse(saved) as User; } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem('gather_user');
    setUser(null);
  }, []);

  const syncProfile = useCallback((profile: Pick<User, 'name' | 'phone'>) => {
    if (!user) return;
    const updated = { ...user, ...profile };
    localStorage.setItem('gather_user', JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  useEffect(() => {
    window.addEventListener('gather:session-expired', logout);
    return () => window.removeEventListener('gather:session-expired', logout);
  }, [logout]);

  const establishSession = async (action: () => Promise<{ token: string; user: User }>) => {
    setLoading(true);
    try {
      const session = await action();
      localStorage.setItem(tokenKey, session.token);
      localStorage.setItem('gather_user', JSON.stringify(session.user));
      setUser(session.user);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    login: (email, password) => establishSession(() => api.login({ email, password })),
    register: (name, email, password) => establishSession(() => api.register({ name, email, password })),
    organizerLogin: (email, password) => establishSession(() => api.organizerLogin({ email, password })),
    syncProfile,
    logout
  }), [user, loading, logout, syncProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider.');
  return value;
}
