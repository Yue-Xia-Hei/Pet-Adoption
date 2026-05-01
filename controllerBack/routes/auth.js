import express from 'express';
import { adminSupabase, supabase } from '../supabaseClient.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';
import { buildAdminSessionPayload, ensureActiveAdminProfile } from '../utils.js';

const router = express.Router();

const getAdminProfileByAuthUserId = async (authUserId) => {
  const { data, error } = await adminSupabase
    .from('admin_users')
    .select('*')
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (error) throw error;
  return ensureActiveAdminProfile(data);
};

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: '邮箱和密码不能为空' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      return res.status(401).json({ error: '管理员登录失败' });
    }

    const adminProfile = await getAdminProfileByAuthUserId(data.user.id);
    res.json(buildAdminSessionPayload(data.session, adminProfile));
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken, appExpiresAt } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: '缺少刷新令牌' });
    }

    if (!appExpiresAt || Date.now() >= new Date(appExpiresAt).getTime()) {
      return res.status(401).json({ error: '登录已超过 3 天，请重新登录' });
    }

    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session || !data.user) {
      return res.status(401).json({ error: '登录已失效，请重新登录' });
    }

    const adminProfile = await getAdminProfileByAuthUserId(data.user.id);
    const payload = buildAdminSessionPayload(data.session, adminProfile);
    res.json({ ...payload, appExpiresAt });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAdminAuth, async (req, res) => {
  res.json({
    id: req.admin.id,
    auth_user_id: req.admin.auth_user_id,
    email: req.admin.email,
    full_name: req.admin.full_name,
    avatar_url: req.admin.avatar_url,
    role: req.admin.role,
    status: req.admin.status,
  });
});

export default router;
