import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import morgan from 'morgan';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { assertProductionSecurity } from './utils/passwordPolicy.js';
import { ensureUploadsDir, getUploadsRoot } from './services/storage.service.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import AdminUser from './models/AdminUser.js';
import bcrypt from 'bcryptjs';
import { ensureDatabaseSeeded } from './seed/autoBootstrap.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { ok } from './utils/apiResponse.js';

async function bootstrap() {
  assertProductionSecurity(env);
  await ensureUploadsDir();
  await connectDB();

  // Auto-create initial admin account on a fresh empty database
  const adminCount = await AdminUser.countDocuments();
  if (adminCount === 0 && env.adminEmail && env.adminPassword) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await AdminUser.create({
      email: env.adminEmail.toLowerCase().trim(),
      passwordHash,
      mustChangePassword: false,
      isActive: true,
    });
    console.log(`[Bootstrap] Created initial admin user: ${env.adminEmail}`);
  }

  // Auto-populate empty collections so every CMS tab shows real data immediately
  await ensureDatabaseSeeded();

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  // Allow CORS on API routes only — never block static JS/CSS/admin assets
  const apiCors = cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (
        env.corsOrigins.includes('*') ||
        env.corsOrigins.includes(origin) ||
        origin.endsWith('.hostingersite.com')
      ) {
        return cb(null, true);
      }
      return cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  });

  app.use(compression());
  app.use(morgan(env.isProd ? 'combined' : 'dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(hpp());

  // Static uploads when using local storage driver
  if (env.storageDriver === 'local') {
    app.use('/uploads', express.static(getUploadsRoot(), { maxAge: '7d' }));
  }

  app.get('/api/health', (req, res) => {
    return ok(res, {
      status: 'ok',
      environment: env.nodeEnv,
      storageDriver: env.storageDriver,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', apiCors, authRoutes);
  app.use('/api/public', apiCors, publicRoutes);
  app.use('/api/admin', apiCors, adminRoutes);

  // Serve built CMS Admin Panel from the same server when admin/dist exists
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const adminDist = path.resolve(__dirname, '../..', 'admin', 'dist');
  const adminIndex = path.join(adminDist, 'index.html');
  if (fs.existsSync(adminIndex)) {
    app.use(express.static(adminDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      return res.sendFile(adminIndex);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  app.listen(env.port, () => {
    console.log(`[Server] chardhamrt-cms backend running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Startup failed:', err.message);
  process.exit(1);
});
