import express from 'express';
import { adminSupabase } from '../supabaseClient.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = 'all', role = 'all' } = req.query;

    let query = adminSupabase.from('users').select('*').order('created_at', { ascending: false });
    if (status === 'admin') query = query.eq('role', 'admin');
    else if (status !== 'all') query = query.eq('status', status);
    if (role !== 'all') query = query.eq('role', role);
    if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) throw error;

    const stats = {
      total: data.length,
      active: data.filter((item) => item.status === 'active').length,
      disabled: data.filter((item) => item.status === 'disabled').length,
      admins: data.filter((item) => item.role === 'admin').length,
    };

    res.json({ data, stats });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await adminSupabase.from('users').select('*').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: '用户不存在' });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { email, password, full_name, role = 'user', status = 'active', phone = null, city = null } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: '姓名、邮箱和密码不能为空' });
    }

    const { data: createdUser, error: createError } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    });
    if (createError) throw createError;

    const { data, error } = await adminSupabase
      .from('users')
      .upsert({
        id: createdUser.user.id,
        email,
        full_name,
        role,
        status,
        phone,
        city,
        rescued_count: 0,
        avatar_url: null,
      }, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const payload = {
      full_name: req.body.full_name?.trim(),
      role: req.body.role,
      status: req.body.status,
      avatar_url: req.body.avatar_url?.trim() || null,
      email: req.body.email?.trim(),
      phone: req.body.phone?.trim() || null,
      city: req.body.city?.trim() || null,
    };

    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

    const { data, error } = await adminSupabase.from('users').update(payload).eq('id', req.params.id).select('*').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: '用户不存在' });

    if (payload.email) {
      const { error: userUpdateError } = await adminSupabase.auth.admin.updateUserById(req.params.id, { email: payload.email });
      if (userUpdateError) throw userUpdateError;
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/password', async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ error: '新密码至少 6 位' });
    }

    const { error } = await adminSupabase.auth.admin.updateUserById(req.params.id, { password });
    if (error) throw error;
    res.json({ message: '密码重置成功' });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { error } = await adminSupabase.auth.admin.deleteUser(req.params.id);
    if (error) throw error;
    res.json({ message: '用户已删除' });
  } catch (err) {
    next(err);
  }
});

export default router;
