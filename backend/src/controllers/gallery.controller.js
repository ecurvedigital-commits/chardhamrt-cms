import { z } from 'zod';
import GalleryItem from '../models/GalleryItem.js';
import { createCrudHandlers } from './adminContent.controller.js';
import { asyncHandler, ok } from '../utils/apiResponse.js';

export const galleryBodySchema = z.object({
  body: z.object({
    mediaType: z.enum(['image', 'video']).default('image'),
    mediaUrl: z.string().trim().min(1, 'Please upload a photo or video'),
    posterUrl: z.string().trim().max(500).optional().default(''),
    caption: z.string().trim().max(500).optional().default(''),
    category: z.string().trim().max(80).optional().default(''),
    order: z.number().int().optional(),
    isActive: z.boolean().optional().default(true),
  }),
});

export const galleryUpdateSchema = z.object({
  body: galleryBodySchema.shape.body.partial(),
});

export const galleryCrud = createCrudHandlers(GalleryItem, 'Gallery item', [
  'mediaUrl',
  'posterUrl',
]);

export const getPublicGallery = asyncHandler(async (req, res) => {
  const items = await GalleryItem.find({ isActive: true })
    .select('mediaType mediaUrl posterUrl caption category order createdAt')
    .sort({ order: 1, createdAt: 1 })
    .lean();
  res.set('Cache-Control', 'no-store');
  return ok(res, items);
});
