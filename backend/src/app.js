import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { ready, sendMessage } from './controllers/misc.controller.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createLimiters } from './middleware/rateLimit.js';
import { validate } from './middleware/validate.js';
import { adminRoutes } from './routes/admin.routes.js';
import { authRoutes } from './routes/auth.routes.js';
import { complaintRoutes } from './routes/complaint.routes.js';
import { schemas } from './utils/validators.js';

export function createApp() {
  const app = express();
  const limits = createLimiters();
  app.set('trust proxy', env.trustProxy);
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'], maxAge: 86_400 }));
  app.use(express.json({ limit: '32kb' }));

  // health answers without the database, so platform checks stay cheap. ready also tests the database.
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/api/ready', ready);
  app.use('/api', limits.api, (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use('/api/auth', authRoutes(limits));
  app.use('/api/complaints', complaintRoutes());
  app.use('/api/admin', adminRoutes());
  app.post('/api/contact', limits.contact, validate(schemas.contact), sendMessage);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
