import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import petRoutes from './routes/pets.js';
import applicationRoutes from './routes/applications.js';
import userRoutes from './routes/users.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 注册路由
app.use('/api/pets', petRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/users', userRoutes);

// 全局错误处理
app.use((err, req, res, next) => {
    console.error('Unhandled API error:', {
        message: err?.message,
        code: err?.code,
        details: err?.details,
        hint: err?.hint,
        stack: err?.stack,
    });
    res.status(500).json({ error: '服务器内部错误', details: err?.message || '未知错误' });
});

app.listen(port, () => {
    console.log(`生命之弧 (Arc of Life) Back-end is running on http://localhost:${port}`);
});
