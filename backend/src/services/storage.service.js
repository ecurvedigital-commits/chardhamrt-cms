import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const uploadsRoot = path.resolve(process.cwd(), env.uploadDir);

if (env.storageDriver === 'cloudinary') {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export async function ensureUploadsDir() {
  if (env.storageDriver === 'local') {
    await fs.mkdir(uploadsRoot, { recursive: true });
  }
}

export function getUploadsRoot() {
  return uploadsRoot;
}

export async function saveUploadedFile(file) {
  if (!file) {
    throw new Error('No file provided');
  }

  const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
  const randomName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
  const isVideo = file.mimetype.startsWith('video/');
  const isPdf = file.mimetype === 'application/pdf';

  if (env.storageDriver === 'cloudinary') {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: env.cloudinary.folder,
          public_id: isPdf ? randomName : path.parse(randomName).name,
          resource_type: isVideo ? 'video' : isPdf ? 'raw' : 'image',
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      uploadStream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      originalName: file.originalname || randomName,
      mimeType: file.mimetype,
      size: file.size,
      driver: 'cloudinary',
    };
  }

  await ensureUploadsDir();
  const destPath = path.join(uploadsRoot, randomName);
  await fs.writeFile(destPath, file.buffer);

  return {
    url: `/uploads/${randomName}`,
    filename: randomName,
    originalName: file.originalname || randomName,
    mimeType: file.mimetype,
    size: file.size,
    driver: 'local',
  };
}

export async function deleteFileByUrl(fileUrl) {
  if (!fileUrl || typeof fileUrl !== 'string') return;

  try {
    if (env.storageDriver === 'cloudinary' && fileUrl.includes('res.cloudinary.com')) {
      const parts = fileUrl.split('/upload/');
      if (parts[1]) {
        const withoutVersion = parts[1].replace(/^v\d+\//, '');
        const isVideo = /\.(mp4|webm)$/i.test(fileUrl);
        const isPdf = /\.pdf$/i.test(fileUrl);
        const publicId = isPdf ? withoutVersion : withoutVersion.replace(/\.[^/.]+$/, '');
        await cloudinary.uploader.destroy(publicId, {
          resource_type: isVideo ? 'video' : isPdf ? 'raw' : 'image',
        });
      }
      return;
    }

    if (fileUrl.startsWith('/uploads/')) {
      const filename = path.basename(fileUrl);
      const targetPath = path.join(uploadsRoot, filename);
      await fs.unlink(targetPath).catch(() => {});
    }
  } catch (err) {
    console.warn(`[Storage] Failed to delete old file (${fileUrl}):`, err.message);
  }
}
