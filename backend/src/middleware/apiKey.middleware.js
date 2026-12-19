import crypto from 'crypto';
import ApiKey from '../models/ApiKey.js';
import { AppError, asyncHandler } from '../utils/apiResponse.js';

export function hashApiKey(rawKey) {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

export const requireApiKey = asyncHandler(async (req, res, next) => {
  const rawKey = req.headers['x-api-key'];
  if (!rawKey || typeof rawKey !== 'string') {
    throw new AppError('Missing x-api-key header.', 401);
  }

  const keyHash = hashApiKey(rawKey.trim());
  const apiKey = await ApiKey.findOne({ keyHash });

  if (!apiKey || !apiKey.isActive) {
    throw new AppError('Invalid or revoked API key.', 401);
  }

  if (apiKey.allowedOrigins && apiKey.allowedOrigins.length > 0) {
    const requestOrigin = req.headers.origin || '';
    const referer = req.headers.referer || '';
    let originToCheck = requestOrigin;

    if (!originToCheck && referer) {
      try {
        originToCheck = new URL(referer).origin;
      } catch {
        originToCheck = '';
      }
    }

    const allowed = apiKey.allowedOrigins.some(
      (o) => o === '*' || o.toLowerCase() === originToCheck.toLowerCase()
    );

    if (!allowed) {
      throw new AppError('Origin not allowed for this API key.', 403);
    }
  }

  // Update lastUsedAt asynchronously without blocking the response
  ApiKey.updateOne({ _id: apiKey._id }, { $set: { lastUsedAt: new Date() } }).catch(() => {});

  req.apiKey = apiKey;
  next();
});
