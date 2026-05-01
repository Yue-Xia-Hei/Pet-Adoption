export type AuthUser = {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  rescued_count: number;
  role: string;
};

export type AuthSession = {
  token: string;
  refreshToken: string;
  tokenExpiresAt: string;
  appExpiresAt: string;
  user: AuthUser;
};

const STORAGE_KEY = 'arc_of_life_session';

export const readSession = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const writeSession = (session: AuthSession) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearSession = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const isAppSessionExpired = (session: AuthSession) => Date.now() >= new Date(session.appExpiresAt).getTime();
export const isAccessTokenExpired = (session: AuthSession) => Date.now() >= new Date(session.tokenExpiresAt).getTime() - 30_000;
