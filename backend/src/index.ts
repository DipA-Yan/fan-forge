import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import postRoutes from './routes/posts';
import subscriptionRoutes from './routes/subscriptions';
import tipRoutes from './routes/tips';
import exploreRoutes from './routes/explore';
import dashboardRoutes from './routes/dashboard';
import reportRoutes from './routes/reports';
import adminRoutes from './routes/admin';

const app = express();
const PORT = process.env.PORT || 5000;

// Stripe webhook needs raw body — must be first
app.use('/api/subscriptions/webhook', express.raw({ type: 'application/json' }));

// Standard middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/tips', tipRoutes);
app.use('/api/explore', exploreRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 FanForge API running on http://localhost:${PORT}`);
});

export default app;
