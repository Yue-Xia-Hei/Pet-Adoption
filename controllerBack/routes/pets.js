import express from 'express';
import { adminSupabase } from '../supabaseClient.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = 'all', type = 'all' } = req.query;

    let query = adminSupabase.from('pets').select('*').order('created_at', { ascending: false });

    if (status !== 'all') query = query.eq('status', status);
    if (type !== 'all') query = query.eq('type', type);
    if (search) query = query.or(`name.ilike.%${search}%,breed.ilike.%${search}%,location.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) throw error;

    const normalizedData = (data || []).map(normalizePetRecord);
    const stats = {
      total: normalizedData.length,
      available: normalizedData.filter((item) => item.status === 'available').length,
      pending: normalizedData.filter((item) => item.status === 'pending').length,
      adopted: normalizedData.filter((item) => item.status === 'adopted').length,
    };

    res.json({ data: normalizedData, stats });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await adminSupabase.from('pets').select('*').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: '宠物不存在' });
    res.json(normalizePetRecord(data));
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = sanitizePetPayload(req.body);
    if (!payload.name || !payload.type || !payload.breed) {
      return res.status(400).json({ error: '宠物名称、类别和品种不能为空' });
    }

    const { data, error } = await adminSupabase.from('pets').insert(payload).select('*').single();
    if (error) throw error;
    res.status(201).json(normalizePetRecord(data));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const payload = sanitizePetPayload(req.body);
    const { data, error } = await adminSupabase.from('pets').update(payload).eq('id', req.params.id).select('*').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: '宠物不存在' });
    res.json(normalizePetRecord(data));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { error } = await adminSupabase.from('pets').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: '宠物已删除' });
  } catch (err) {
    next(err);
  }
});

function normalizePetRecord(record) {
  const story = record.story || record.description || null;
  const characteristics = Array.isArray(record.characteristics)
    ? record.characteristics
    : Array.isArray(record.personality_tags)
      ? record.personality_tags
      : [];

  const healthStatus = record.health_status && typeof record.health_status === 'object'
    ? record.health_status
    : buildHealthStatusFromLegacyFields(record);

  return {
    ...record,
    age_text: record.age_text || record.age_group || null,
    story,
    description: story,
    characteristics,
    personality_tags: characteristics,
    health_status: healthStatus,
    vaccination_info: record.vaccination_info || formatVaccinationInfo(healthStatus),
    medical_history: record.medical_history || null,
  };
}

function sanitizePetPayload(body) {
  const ageText = body.age_text?.trim() || body.age_group?.trim() || null;
  const story = body.story?.trim() || body.description?.trim() || null;
  const characteristics = normalizeTags(body.characteristics ?? body.personality_tags);
  const healthStatus = normalizeHealthStatus(body.health_status, body.vaccination_info, body.medical_history);

  return {
    name: body.name?.trim(),
    type: body.type,
    breed: body.breed?.trim(),
    age_text: ageText,
    age_group: ageText,
    age_value: body.age_value ? Number(body.age_value) : null,
    gender: body.gender || null,
    weight_text: body.weight_text?.trim() || null,
    image_url: body.image_url?.trim() || null,
    location: body.location?.trim() || null,
    story,
    description: story,
    characteristics,
    personality_tags: characteristics,
    health_status: healthStatus,
    vaccination_info: body.vaccination_info?.trim() || null,
    medical_history: body.medical_history?.trim() || null,
    status: body.status || 'available',
  };
}

function normalizeTags(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(/[、,，]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeHealthStatus(healthStatus, vaccinationInfo, medicalHistory) {
  if (healthStatus && typeof healthStatus === 'object' && !Array.isArray(healthStatus)) {
    return healthStatus;
  }

  const normalizedVaccinationInfo = vaccinationInfo?.trim() || null;
  const normalizedMedicalHistory = medicalHistory?.trim() || null;

  if (!normalizedVaccinationInfo && !normalizedMedicalHistory) {
    return null;
  }

  return {
    summary: normalizedVaccinationInfo,
    medical_history: normalizedMedicalHistory,
  };
}

function buildHealthStatusFromLegacyFields(record) {
  if (!record.vaccination_info && !record.medical_history) {
    return null;
  }

  return {
    summary: record.vaccination_info || null,
    medical_history: record.medical_history || null,
  };
}

function formatVaccinationInfo(healthStatus) {
  if (!healthStatus || typeof healthStatus !== 'object') {
    return null;
  }

  return healthStatus.summary || null;
}

export default router;
