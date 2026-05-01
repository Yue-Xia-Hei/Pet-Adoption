import { createSupabaseClient, supabase } from '../supabaseClient.js';

export const requireAuth = async (req, res, next) => {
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
      return res.status(401).json({ error: '登录凭证无效，请重新登录' });
    }

    req.accessToken = token;
    req.user = user;
    req.userId = user.id;
    req.supabase = createSupabaseClient(token);
    next();
  } catch (err) {
    next(err);
  }
};
