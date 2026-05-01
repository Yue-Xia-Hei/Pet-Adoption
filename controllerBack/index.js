import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import petRoutes from './routes/pets.js';
import applicationRoutes from './routes/applications.js';
import userRoutes from './routes/users.js';
import profileRoutes from './routes/profile.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3011;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3010';

app.use(cors({ origin: frontendOrigin, credentials: false }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/admin/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/admin/auth', authRoutes);
app.use('/api/admin/pets', petRoutes);
app.use('/api/admin/applications', applicationRoutes);
app.use('/api/admin/users', userRoutes);
app.use('/api/admin/profile', profileRoutes);

app.use((err, req, res, next) => {
  console.error('Unhandled controller API error:', {
    message: err?.message,
    code: err?.code,
    details: err?.details,
    hint: err?.hint,
    stack: err?.stack,
  });

  const status = err?.statusCode || 500;
  res.status(status).json({ error: err?.message || '服务器内部错误' });
});

app.listen(port, () => {
  console.log(`Arc of Life Controller API is running on http://localhost:${port}`);
});
