import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

import mediaRoutes from './routes/media.routes.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import customerRoutes from './routes/customer.routes.js';
import sellerRoutes from './routes/seller.routes.js';
import courierRoutes from './routes/courier.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapiPath = path.resolve(__dirname, '../swagger/openapi.json');
let openapiDocument = null;
try {
  openapiDocument = JSON.parse(fs.readFileSync(openapiPath, 'utf8'));
} catch {
  openapiDocument = { openapi: '3.0.0', info: { title: "SON'AA API", version: '1.0.0' }, paths: {} };
}

const app = express();
const PORT = Number(process.env.PORT || 5000);
const rawCorsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawCorsOrigin
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(cleanOrigin) ||
        /^https:\/\/son3a([a-z0-9-]*)\.vercel\.app$/i.test(cleanOrigin) ||
        /^http:\/\/localhost:\d+$/.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// Root & Health check
app.get('/', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'sonaa-backend', message: "SON'AA API is running" });
});

app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'sonaa-backend' });
});

// Swagger OpenAPI 3.0 UI & JSON Spec
app.get('/api-docs.json', (_req, res) => res.json(openapiDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

// API Routes
app.use('/api/media', mediaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api', customerRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/courier', courierRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SON'AA Backend running at http://localhost:${PORT}`);
    console.log(`Swagger API Docs available at http://localhost:${PORT}/api-docs`);
  });
}

export default app;
