import crypto from 'crypto';
import { z } from 'zod';
import ApiKey from '../models/ApiKey.js';
import { hashApiKey } from '../middleware/apiKey.middleware.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';

export const createApiKeySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Key name is required').max(80),
    allowedOrigins: z.array(z.string().trim()).optional().default([]),
  }),
});

function generateRawApiKey() {
  return `cdrt_live_${crypto.randomBytes(32).toString('hex')}`;
}

export const listApiKeys = asyncHandler(async (req, res) => {
  const keys = await ApiKey.find()
    .select('-keyHash')
    .sort({ createdAt: -1 })
    .lean();
  return ok(res, keys);
});

export const createApiKey = asyncHandler(async (req, res) => {
  const { name, allowedOrigins } = req.validated.body;
  const rawKey = generateRawApiKey();

  const created = await ApiKey.create({
    name,
    keyPrefix: rawKey.slice(0, 12),
    keyHash: hashApiKey(rawKey),
    allowedOrigins: allowedOrigins.filter(Boolean),
    isActive: true,
  });

  return ok(
    res,
    {
      id: created._id,
      name: created.name,
      keyPrefix: created.keyPrefix,
      allowedOrigins: created.allowedOrigins,
      isActive: created.isActive,
      createdAt: created.createdAt,
      fullKey: rawKey,
    },
    'API key created. Copy the full key now — it will not be shown again.',
    201
  );
});

export const revokeApiKey = asyncHandler(async (req, res) => {
  const key = await ApiKey.findById(req.params.id);
  if (!key) {
    throw new AppError('API key not found.', 404);
  }

  key.isActive = false;
  key.revokedAt = new Date();
  await key.save();

  return ok(res, { id: key._id, isActive: false, revokedAt: key.revokedAt }, 'API key revoked');
});

export const rotateApiKey = asyncHandler(async (req, res) => {
  const existing = await ApiKey.findById(req.params.id);
  if (!existing) {
    throw new AppError('API key not found.', 404);
  }

  // Revoke old key
  existing.isActive = false;
  existing.revokedAt = new Date();
  await existing.save();

  // Issue replacement key with same name & origins
  const rawKey = generateRawApiKey();
  const replacement = await ApiKey.create({
    name: existing.name,
    keyPrefix: rawKey.slice(0, 12),
    keyHash: hashApiKey(rawKey),
    allowedOrigins: existing.allowedOrigins,
    isActive: true,
  });

  return ok(
    res,
    {
      id: replacement._id,
      name: replacement.name,
      keyPrefix: replacement.keyPrefix,
      allowedOrigins: replacement.allowedOrigins,
      isActive: replacement.isActive,
      createdAt: replacement.createdAt,
      fullKey: rawKey,
    },
    'API key rotated. Copy the new key now — it will not be shown again.',
    201
  );
});
