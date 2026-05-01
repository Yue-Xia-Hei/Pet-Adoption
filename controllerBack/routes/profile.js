import express from 'express';
import { adminSupabase, supabase } from '../supabaseClient.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', async (req, res) => {
  res.json(req.admin);
});

router.put('/', async (req, res, next) => {
  try {
    const payload = {
      full_name: req.body.full_name?.trim(),
      avatar_url: req.body.avatar_url?.trim() || null,
    };

    if (!payload.full_name) {
      return res.status(400).json({ error: '姓名不能为空' });
    }

    const { data, error } = await adminSupabase
      .from('admin_users')
      .update(payload)
      .eq('id', req.admin.id)
      .select('*')
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.put('/password', async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ error: '新密码至少 6 位' });
    }

    const { error } = await adminSupabase.auth.admin.updateUserById(req.admin.auth_user_id, { password });
    if (error) throw error;

    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;

    res.json({ message: '密码修改成功' });
  } catch (err) {
    next(err);
  }
});

export default router;
