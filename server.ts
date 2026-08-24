import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectToDatabase, getDatabaseStatus } from './server/db/connection.js';
import { authRouter } from './server/routes/auth.js';
import { ordersRouter } from './server/routes/orders.js';
import { agentsRouter } from './server/routes/agents.js';
import { zonesRouter } from './server/routes/zones.js';
import { rateCardsRouter } from './server/routes/rateCards.js';
import { notificationsRouter } from './server/routes/notifications.js';
import { telemetryRouter } from './server/routes/telemetry.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Connect to Database
  await connectToDatabase();

  // Health and DB status endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    const dbStatus = getDatabaseStatus();
    res.json({
      status: 'ok',
      service: 'Last-Mile Logistics Engine',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: {
        provider: 'MongoDB / Mongoose',
        mode: dbStatus.mode,
        connected: dbStatus.isConnected,
        readyState: dbStatus.mongooseReadyState,
        uriConfigured: Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== ''),
      },
    });
  });

  // REST API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/agents', agentsRouter);
  app.use('/api/zones', zonesRouter);
  app.use('/api/rate-cards', rateCardsRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/telemetry', telemetryRouter);

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Last-Mile Logistics Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
});
