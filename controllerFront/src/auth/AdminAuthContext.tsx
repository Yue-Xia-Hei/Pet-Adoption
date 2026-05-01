import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { apiRequest, API_BASE_URL } from '../api/client';
import {
  clearAdminSession,
  isAdminAccessTokenExpired,
  isAdminAppSessionExpired,
  readAdminSession,
  writeAdminSession,
} from './session';
import type { AdminProfile, AdminSession } from './session';

type AdminAuthContextValue = {
  session: AdminSession | null;
  admin: AdminProfile | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  authenticatedFetch: (path: string, init?: RequestInit) => Promise<Response>;
  setSessionData: (nextSession: AdminSession | null) => void;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AdminSession | null>(() => readAdminSession());
  const [isReady, setIsReady] = useState(false);

  const setSessionData = (nextSession: AdminSession | null) => {
    setSession(nextSession);
    if (nextSession) writeAdminSession(nextSession);
    else clearAdminSession();
  };

  const logout = () => setSessionData(null);

  const refreshSession = async (currentSession: AdminSession) => {
    if (isAdminAppSessionExpired(currentSession)) {
      logout();
      throw new Error('登录已超过 3 天，请重新登录');
    }

    const refreshed = await apiRequest<AdminSession>('/api/admin/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: currentSession.refreshToken,
        appExpiresAt: currentSession.appExpiresAt,
      }),
    });

    const nextSession = { ...refreshed, appExpiresAt: currentSession.appExpiresAt };
    setSessionData(nextSession);
    return nextSession;
  };

  const ensureValidSession = async () => {
    const current = readAdminSession();
    if (!current) {
      setSessionData(null);
      throw new Error('请先登录管理员账号');
    }

    if (isAdminAppSessionExpired(current)) {
      logout();
      throw new Error('登录已超过 3 天，请重新登录');
    }

    if (isAdminAccessTokenExpired(current)) {
      return refreshSession(current);
    }

    if (session?.token !== current.token) {
      setSession(current);
    }

    return current;
  };

  const login = async (email: string, password: string) => {
    const nextSession = await apiRequest<AdminSession>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setSessionData(nextSession);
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

    if (response.status === 401 || response.status === 403) {
      logout();
      throw new Error('管理员登录已失效，请重新登录');
    }

    return response;
  };

  useEffect(() => {
    const initialize = async () => {
      const current = readAdminSession();
      if (!current) {
        setIsReady(true);
        return;
      }

      try {
        const validSession = isAdminAccessTokenExpired(current) ? await refreshSession(current) : current;
        const response = await fetch(`${API_BASE_URL}/api/admin/auth/me`, {
          headers: { Authorization: `Bearer ${validSession.token}` },
        });

        if (!response.ok) {
          throw new Error('获取管理员信息失败');
        }

        const admin = (await response.json()) as AdminProfile;
        setSessionData({ ...validSession, admin });
      } catch {
        logout();
      } finally {
        setIsReady(true);
      }
    };

    initialize();
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      admin: session?.admin || null,
      isAuthenticated: Boolean(session),
      isReady,
      login,
      logout,
      authenticatedFetch,
      setSessionData,
    }),
    [session, isReady],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth 必须在 AdminAuthProvider 中使用');
  }
  return context;
};
