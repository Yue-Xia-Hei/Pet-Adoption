import express from 'express';
import { adminSupabase } from '../supabaseClient.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = 'all' } = req.query;

    let query = adminSupabase
      .from('applications')
      .select(`
        *,
        pets ( id, name, breed, image_url, type, status ),
        users ( id, full_name, email, role, status )
      `)
      .order('created_at', { ascending: false });

    if (status !== 'all') query = query.eq('status', status);
    if (search) query = query.or(`applicant_name.ilike.%${search}%,contact_info.ilike.%${search}%,motivation.ilike.%${search}%,living_environment.ilike.%${search}%,housing_type.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) throw error;

    const normalizedData = (data || []).map(normalizeApplicationRecord);
    const stats = {
      total: normalizedData.length,
      pending: normalizedData.filter((item) => item.status === 'pending').length,
      reviewing: normalizedData.filter((item) => item.status === 'reviewing').length,
      approved: normalizedData.filter((item) => item.status === 'approved').length,
      rejected: normalizedData.filter((item) => item.status === 'rejected').length,
    };

    res.json({ data: normalizedData, stats });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await adminSupabase
      .from('applications')
      .select(`
        *,
        pets ( * ),
        users ( id, full_name, email, role, status )
      `)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: '申请不存在' });
    res.json(normalizeApplicationRecord(data));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status, review_note } = req.body;
    const allowed = ['pending', 'reviewing', 'approved', 'rejected'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: '无效的申请状态' });
    }

    const { data, error } = await adminSupabase
      .from('applications')
      .update({
        status,
        review_note: review_note?.trim() || null,
        reviewed_at: ['approved', 'rejected'].includes(status) ? new Date().toISOString() : null,
        reviewed_by: ['approved', 'rejected'].includes(status) ? req.admin.id : null,
      })
      .eq('id', req.params.id)
      .select(`
        *,
        pets ( id, name, breed, image_url, type, status ),
        users ( id, full_name, email )
      `)
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: '申请不存在' });
    res.json(normalizeApplicationRecord(data));
  } catch (err) {
    next(err);
  }
});

function normalizeApplicationRecord(record) {
  return {
    ...record,
    living_environment: record.living_environment || record.housing_type || null,
    housing_type: record.housing_type || record.living_environment || null,
  };
}

export default router;
