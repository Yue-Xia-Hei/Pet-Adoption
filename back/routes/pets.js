import express from 'express';
import { supabase } from '../supabaseClient.js';

const router = express.Router();

// 获取宠物列表 (按类别、支持分页)
router.get('/', async (req, res, next) => {
    try {
        const { type, page = 1, limit = 10 } = req.query;

        let query = supabase.from('pets').select('*', { count: 'exact' });

        // 如果有类型过滤
        if (type && type !== 'all') {
            const dbType = type === '狗狗' ? 'dog' : type === '猫咪' ? 'cat' : 'other';
            query = query.eq('type', dbType);
        }

        // 分页处理
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        query = query.range(from, to).order('created_at', { ascending: false });

        const { data, count, error } = await query;
        if (error) throw error;

        res.json({ data, meta: { total: count, page, limit } });
    } catch (err) {
        next(err);
    }
});

// 获取单一宠物详情
router.get('/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabase
            .from('pets')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        if (!data) return res.status(404).json({ error: '宠物未找到' });

        res.json(data);
    } catch (err) {
        next(err);
    }
});

export default router;
