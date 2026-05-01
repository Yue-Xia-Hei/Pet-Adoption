const APP_SESSION_MS = 3 * 24 * 60 * 60 * 1000;

export const buildAdminSessionPayload = (session, adminProfile) => ({
  token: session.access_token,
  refreshToken: session.refresh_token,
  tokenExpiresAt: new Date(Date.now() + (session.expires_in || 3600) * 1000).toISOString(),
  appExpiresAt: new Date(Date.now() + APP_SESSION_MS).toISOString(),
  admin: {
    id: adminProfile.id,
    auth_user_id: adminProfile.auth_user_id,
    email: adminProfile.email,
    full_name: adminProfile.full_name,
    avatar_url: adminProfile.avatar_url,
    role: adminProfile.role,
    status: adminProfile.status,
  },
});

export const ensureActiveAdminProfile = (adminProfile) => {
  if (!adminProfile) {
    throw new Error('当前账号没有控制台访问权限');
  }

  if (adminProfile.status !== 'active') {
    throw new Error('管理员账号已被停用');
  }

  return adminProfile;
};
