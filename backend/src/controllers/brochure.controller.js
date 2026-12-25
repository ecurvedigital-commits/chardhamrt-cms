import { z } from 'zod';
import Brochure from '../models/Brochure.js';
import { deleteFileByUrl } from '../services/storage.service.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';

export const brochureBodySchema = z.object({
  body: z.object({
    title: z.string().trim().min(1, 'Title is required').max(160),
    category: z.string().trim().min(1, 'Category is required').max(100),
    duration: z.string().trim().max(80).optional().default(''),
    routePath: z.string().trim().max(160).optional().default(''),
    pdfUrl: z.string().trim().max(500).optional().default(''),
    originalName: z.string().trim().max(260).optional().default(''),
    fileSize: z.number().nonnegative().optional().default(0),
    sortOrder: z.number().int().optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
});

export const brochureUpdateSchema = z.object({
  body: brochureBodySchema.shape.body.partial(),
});

export const listBrochures = asyncHandler(async (req, res) => {
  const items = await Brochure.find().sort({ category: 1, sortOrder: 1, createdAt: 1 }).lean();
  return ok(res, items);
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function assertUniqueBrochure({ title, routePath, excludeId = null }) {
  const excludeFilter = excludeId ? { _id: { $ne: excludeId } } : {};

  if (title) {
    const duplicateTitle = await Brochure.findOne({
      ...excludeFilter,
      title: { $regex: `^${escapeRegex(title.trim())}$`, $options: 'i' },
    }).lean();
    if (duplicateTitle) {
      throw new AppError(
        `An itinerary named "${duplicateTitle.title}" already exists. Please use a different name or edit the existing one.`,
        409
      );
    }
  }

  if (routePath) {
    const duplicateRoute = await Brochure.findOne({
      ...excludeFilter,
      routePath: routePath.trim(),
    }).lean();
    if (duplicateRoute) {
      throw new AppError(
        `That trip page is already linked to "${duplicateRoute.title}". Please edit that brochure instead.`,
        409
      );
    }
  }
}

export const createBrochure = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  await assertUniqueBrochure({ title: data.title, routePath: data.routePath });
  const item = await Brochure.create(data);
  return ok(res, item, 'Brochure created successfully', 201);
});

export const updateBrochure = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await Brochure.findById(id);
  if (!existing) {
    throw new AppError('Brochure not found.', 404);
  }

  const data = req.validated.body;
  await assertUniqueBrochure({
    title: data.title !== undefined ? data.title : existing.title,
    routePath: data.routePath !== undefined ? data.routePath : existing.routePath,
    excludeId: id,
  });
  const previousPdfUrl = existing.pdfUrl;

  Object.assign(existing, data);
  await existing.save();

  if (data.pdfUrl !== undefined && previousPdfUrl && previousPdfUrl !== data.pdfUrl) {
    await deleteFileByUrl(previousPdfUrl);
  }

  return ok(res, existing, 'Brochure updated successfully');
});

export const deleteBrochure = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await Brochure.findByIdAndDelete(id);
  if (!existing) {
    throw new AppError('Brochure not found.', 404);
  }

  if (existing.pdfUrl) {
    await deleteFileByUrl(existing.pdfUrl);
  }

  return ok(res, { id }, 'Brochure deleted successfully');
});

export const reorderBrochures = asyncHandler(async (req, res) => {
  const { orderedIds } = req.validated.body;
  const ops = orderedIds.map((id, idx) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { sortOrder: idx } },
    },
  }));
  await Brochure.bulkWrite(ops);
  const items = await Brochure.find().sort({ category: 1, sortOrder: 1, createdAt: 1 }).lean();
  return ok(res, items, 'Brochure order updated');
});

export const getPublicBrochures = asyncHandler(async (req, res) => {
  const items = await Brochure.find({ isActive: true })
    .select('title category duration routePath pdfUrl originalName fileSize sortOrder')
    .sort({ category: 1, sortOrder: 1, createdAt: 1 })
    .lean();
  res.set('Cache-Control', 'no-store');
  return ok(res, items);
});
