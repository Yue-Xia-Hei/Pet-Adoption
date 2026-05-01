import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { clearSession, isAccessTokenExpired, isAppSessionExpired, readSession, writeSession } from './session';
import type { AuthSession } from './session';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

type AuthContextValue = {
  session: AuthSession | null;
  user: AuthSession['user'] | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { full_name: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  authenticatedFetch: (path: string, init?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const requestJson = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data as T;
};

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession());
  const [isReady, setIsReady] = useState(false);

  const persistSession = (nextSession: AuthSession | null) => {
    setSession(nextSession);
    if (nextSession) {
      writeSession(nextSession);
    } else {
      clearSession();
    }
  };

  const logout = () => {
    persistSession(null);
  };

  const refreshSession = async (currentSession: AuthSession) => {
    if (isAppSessionExpired(currentSession)) {
      logout();
      throw new Error('登录已超过 3 天，请重新登录');
    }

    const refreshed = await requestJson<AuthSession>('/api/users/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: currentSession.refreshToken,
        appExpiresAt: currentSession.appExpiresAt,
      }),
    });

    const nextSession = { ...refreshed, appExpiresAt: currentSession.appExpiresAt };
    persistSession(nextSession);
    return nextSession;
  };

  const ensureValidSession = async () => {
    const current = readSession();
    if (!current) {
      persistSession(null);
      throw new Error('请先登录');
    }

    if (isAppSessionExpired(current)) {
      logout();
      throw new Error('登录已超过 3 天，请重新登录');
    }

    if (isAccessTokenExpired(current)) {
      return refreshSession(current);
    }

    if (session?.token !== current.token) {
      setSession(current);
    }

    return current;
  };

  const login = async (email: string, password: string) => {
    const nextSession = await requestJson<AuthSession>('/api/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistSession(nextSession);
  };

  const register = async ({ full_name, email, password }: { full_name: string; email: string; password: string }) => {
    const nextSession = await requestJson<AuthSession>('/api/users/register', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password }),
    });
    persistSession(nextSession);
  };

  const authenticatedFetch = async (path: string, init: RequestInit = {}) => {
    const validSession = await ensureValidSession();
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${validSession.token}`,
        ...(init.headers || {}),
      },
    });

    if (response.status === 401) {
      logout();
      throw new Error('登录已失效，请重新登录');
    }

    return response;
  };

  useEffect(() => {
    const initialize = async () => {
      const current = readSession();
      if (!current) {
        setIsReady(true);
        return;
      }

      try {
        const validSession = isAccessTokenExpired(current) ? await refreshSession(current) : current;
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${validSession.token}` },
        });

        if (!response.ok) {
          throw new Error('获取用户信息失败');
        }

        const user = await response.json();
        persistSession({ ...validSession, user });
      } catch {
        logout();
      } finally {
        setIsReady(true);
      }
    };

    initialize();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user || null,
      isAuthenticated: Boolean(session),
      isReady,
      login,
      register,
      logout,
      authenticatedFetch,
    }),
    [session, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 中使用');
  }
  return context;
};
