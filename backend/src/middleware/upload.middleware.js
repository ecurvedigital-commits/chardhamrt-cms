import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import { AppError } from '../utils/apiResponse.js';

const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

const VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
const VIDEO_EXTS = new Set(['.mp4', '.webm']);

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: Math.max(env.maxImageSizeBytes, env.maxVideoSizeBytes),
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isImage = IMAGE_MIMES.has(file.mimetype) && IMAGE_EXTS.has(ext);
    const isVideo = VIDEO_MIMES.has(file.mimetype) && VIDEO_EXTS.has(ext);

    if (!isImage && !isVideo) {
      return cb(
        new AppError(
          'Unsupported file type. Allowed images: jpg, png, webp, svg. Allowed videos: mp4, webm.',
          400
        )
      );
    }
    cb(null, true);
  },
});

export function handleSingleUpload(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('File exceeds maximum allowed upload size.', 400));
      }
      return next(err);
    }

    if (!req.file) {
      return next(new AppError('No file uploaded. Use form field "file".', 400));
    }

    const isVideo = VIDEO_MIMES.has(req.file.mimetype);
    const limit = isVideo ? env.maxVideoSizeBytes : env.maxImageSizeBytes;
    if (req.file.size > limit) {
      const limitMb = Math.round(limit / (1024 * 1024));
      return next(
        new AppError(
          `${isVideo ? 'Video' : 'Image'} exceeds maximum size limit of ${limitMb} MB.`,
          400
        )
      );
    }

    next();
  });
}
