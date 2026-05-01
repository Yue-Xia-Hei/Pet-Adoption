export type AdminProfile = {
  id: string;
  auth_user_id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: string;
  status: string;
};

export type AdminSession = {
  token: string;
  refreshToken: string;
  tokenExpiresAt: string;
  appExpiresAt: string;
  admin: AdminProfile;
};

const STORAGE_KEY = 'arc_of_life_admin_session';

export const readAdminSession = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const writeAdminSession = (session: AdminSession) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearAdminSession = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const isAdminAppSessionExpired = (session: AdminSession) => Date.now() >= new Date(session.appExpiresAt).getTime();
export const isAdminAccessTokenExpired = (session: AdminSession) => Date.now() >= new Date(session.tokenExpiresAt).getTime() - 30_000;
