import express from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { pet_id, applicant_name, contact_info, motivation, living_environment, agreement_signed } = req.body;

    if (!pet_id || !applicant_name || !contact_info || !motivation || !living_environment) {
      return res.status(400).json({ error: '请完整填写申请信息' });
    }

    if (!agreement_signed) {
      return res.status(400).json({ error: '必须同意领养协议' });
    }

    const { data, error } = await req.supabase
      .from('applications')
      .insert([
        {
          user_id: req.userId,
          pet_id,
          applicant_name,
          contact_info,
          motivation,
          living_environment,
          agreement_signed: true,
          status: 'pending',
        },
      ])
      .select('*, pets(id, name, image_url, status)');

    if (error) throw error;
    res.status(201).json({ message: '申请提交成功', data: data[0] });
  } catch (err) {
    next(err);
  }
});

router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('applications')
      .select(`
        *,
        pets (
          id, name, image_url, status
        )
      `)
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const allCount = data.length;
    const pendingCount = data.filter((item) => item.status === 'pending').length;

    res.json({
      data,
      stats: { total: allCount, pending: pendingCount },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
