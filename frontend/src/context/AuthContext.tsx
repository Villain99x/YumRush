import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as authApi from '../api/authApi';
import { getStoredToken, setStoredToken } from '../api/client';
import type { AuthResponse, AuthUser } from '../types';

const USER_KEY = 'yumrush.user';

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function writeStoredUser(user: AuthUser | null): void {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

function applyAuthPayload(res: AuthResponse): AuthUser {
  const user: AuthUser = {
    userId: res.userId,
    email: res.email,
    role: res.role,
  };
  setStoredToken(res.accessToken);
  writeStoredUser(user);
  return user;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (!getStoredToken()) {
      writeStoredUser(null);
      return null;
    }
    return readStoredUser();
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredToken()) {
      writeStoredUser(null);
      setUser(null);
    } else {
      setUser(readStoredUser());
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    setUser(applyAuthPayload(res));
  }, []);

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    const res = await authApi.register({ email, password, fullName });
    setUser(applyAuthPayload(res));
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    writeStoredUser(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
