import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import sharedRoutes from './routes/sharedRoutes.js';
import { ensureSeeded } from './seed/seedData.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || 'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'PulseWork EMS API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shared', sharedRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'An unexpected server error occurred.',
  });
});

async function start() {
  await connectDatabase();
  await ensureSeeded();
  app.listen(PORT, () => {
    console.log(`[Server] PulseWork EMS backend running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Failed]', err);
  process.exit(1);
});
