import { createSupabaseClient, supabase } from '../supabaseClient.js';

export const requireAdminAuth = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: '未登录或登录已失效' });
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: '管理员登录凭证无效，请重新登录' });
    }

    const authSupabase = createSupabaseClient(token);
    const { data: adminProfile, error: profileError } = await authSupabase
      .from('admin_users')
      .select('*')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError || !adminProfile) {
      return res.status(403).json({ error: '当前账号没有控制台访问权限' });
    }

    if (adminProfile.status !== 'active') {
      return res.status(403).json({ error: '管理员账号已被停用' });
    }

    req.accessToken = token;
    req.user = user;
    req.userId = user.id;
    req.admin = adminProfile;
    req.supabase = authSupabase;
    next();
  } catch (err) {
    next(err);
  }
};
