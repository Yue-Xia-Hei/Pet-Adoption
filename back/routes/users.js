import express from 'express';
import { createAdminSupabaseClient, createSupabaseClient, supabase } from '../supabaseClient.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const APP_SESSION_MS = 3 * 24 * 60 * 60 * 1000;

const ensureUserProfile = async ({ user, accessToken, fullName }) => {
  const profileClient = createSupabaseClient(accessToken);
  const desiredFullName = fullName || user.user_metadata?.full_name || user.email?.split('@')[0] || '新用户';

  const { data: existingProfile, error: profileLookupError } = await profileClient
    .from('users')
    .select('id, full_name, avatar_url, rescued_count, role')
    .eq('id', user.id)
    .maybeSingle();

  if (!profileLookupError && existingProfile) {
    return existingProfile;
  }

  const profilePayload = {
    id: user.id,
    full_name: desiredFullName,
    role: existingProfile?.role || 'user',
    rescued_count: existingProfile?.rescued_count || 0,
    avatar_url: existingProfile?.avatar_url || null,
  };

  const { data: insertedProfile, error: profileInsertError } = await profileClient
    .from('users')
    .upsert(profilePayload, { onConflict: 'id' })
    .select('id, full_name, avatar_url, rescued_count, role')
    .maybeSingle();

  if (!profileInsertError && insertedProfile) {
    return insertedProfile;
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    throw profileInsertError || profileLookupError || new Error('用户资料同步失败，请配置 SUPABASE_SERVICE_ROLE_KEY');
  }

  const { data: adminProfile, error: adminProfileError } = await adminClient
    .from('users')
    .upsert(profilePayload, { onConflict: 'id' })
    .select('id, full_name, avatar_url, rescued_count, role')
    .maybeSingle();

  if (adminProfileError) {
    throw adminProfileError;
  }

  if (!adminProfile) {
    throw new Error('用户资料同步失败');
  }

  return adminProfile;
};

const toAuthPayload = async (session, fallbackFullName) => {
  if (!session?.access_token) {
    throw new Error('认证会话创建失败');
  }

  const profile = await ensureUserProfile({
    user: session.user,
    accessToken: session.access_token,
    fullName: fallbackFullName,
  });

  return {
    token: session.access_token,
    refreshToken: session.refresh_token,
    tokenExpiresAt: new Date(Date.now() + (session.expires_in || 3600) * 1000).toISOString(),
    appExpiresAt: new Date(Date.now() + APP_SESSION_MS).toISOString(),
    user: {
      id: session.user.id,
      email: session.user.email,
      full_name: profile?.full_name || session.user.user_metadata?.full_name || fallbackFullName || '',
      avatar_url: profile?.avatar_url || null,
      rescued_count: profile?.rescued_count || 0,
      role: profile?.role || 'user',
    },
  };
};

router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: '姓名、邮箱和密码不能为空' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度至少为 6 位' });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name },
      },
    });

    if (error) throw error;
    if (!data.user || !data.session) {
      return res.status(400).json({ error: '注册成功，但未生成登录会话，请确认 Supabase 已关闭邮箱确认' });
    }

    res.status(201).json(await toAuthPayload(data.session, full_name));
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: '邮箱和密码不能为空' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.code === 'invalid_credentials') {
        return res.status(401).json({ error: '邮箱或密码错误' });
      }
      throw error;
    }

    if (!data.session) {
      return res.status(401).json({ error: '登录失败，请重新尝试' });
    }

    res.json(await toAuthPayload(data.session));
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
    if (error || !data.session) {
      return res.status(401).json({ error: '登录已失效，请重新登录' });
    }

    const payload = await toAuthPayload(data.session);
    res.json({ ...payload, appExpiresAt });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await ensureUserProfile({
      user: req.user,
      accessToken: req.accessToken,
    });

    res.json({
      id: req.user.id,
      email: req.user.email,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
      rescued_count: profile.rescued_count,
      role: profile.role,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const profile = await ensureUserProfile({
      user: req.user,
      accessToken: req.accessToken,
    });

    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.get('/favorites', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('pet_favorites')
      .select(`
        id,
        pets (
          id, name, type, breed, age_text, image_url, location, gender
        )
      `)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
