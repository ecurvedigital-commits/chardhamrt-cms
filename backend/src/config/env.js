import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend/ or parent chardhamrt-cms/
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const parseList = (val, fallback = []) => {
  if (!val) return fallback;
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  appUrl: process.env.APP_URL || `http://localhost:${Number(process.env.PORT) || 5000}`,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chardhamrt_cms',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-in-prod',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite:
    process.env.COOKIE_SAMESITE ||
    (process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production' ? 'none' : 'lax'),
  corsOrigins: parseList(process.env.CORS_ORIGINS, [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://chardhamrt.com',
    'https://www.chardhamrt.com',
  ]),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@chardhamrt.com',
  adminPassword: process.env.ADMIN_PASSWORD || '123456',
  storageDriver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxImageSizeBytes: (Number(process.env.MAX_IMAGE_SIZE_MB) || 5) * 1024 * 1024,
  maxVideoSizeBytes: (Number(process.env.MAX_VIDEO_SIZE_MB) || 50) * 1024 * 1024,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'chardhamrt-cms',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Raghuvanshi Travels <noreply@chardhamrt.com>',
    notifyEmail: process.env.ENQUIRY_NOTIFY_EMAIL || '',
  },
};
