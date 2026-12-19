import { z } from 'zod';
import PageEdit from '../models/PageEdit.js';
import { asyncHandler, ok } from '../utils/apiResponse.js';

// http(s), tel:, mailto:, WhatsApp, #anchors and relative paths; never javascript:, data: etc.
const isSafeUrl = (url) => {
  const compact = url.replace(/[\u0000- ]/g, '');
  return !/^[a-z][a-z0-9+.-]*:/i.test(compact) || /^(https?|tel|mailto|whatsapp):/i.test(compact);
};

const urlField = z
  .string()
  .trim()
  .min(1, 'Link or file address is required')
  .max(2000)
  .refine(isSafeUrl, 'This type of link is not allowed');

const textValue = z
  .object({
    text: z.string().max(10000).optional(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Invalid colour').optional(),
    fontSize: z.number().min(8).max(200).optional(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    align: z.enum(['left', 'center', 'right', 'justify']).optional(),
  })
  .strict();
const imageValue = z.object({ src: urlField.optional(), alt: z.string().max(500).optional() }).strict();
const videoValue = z.object({ src: urlField }).strict();
const linkValue = z.object({ href: urlField }).strict();

const target = {
  page: z.string().regex(/^(\*|\/[^\s]*)$/, 'Invalid page').max(300),
  key: z.string().min(1).max(12000),
};
const edit = (kind, value) =>
  z.object({ ...target, kind: z.literal(kind), original: z.string().max(10000), value });

export const savePageEditsSchema = z.object({
  body: z.object({
    save: z
      .array(
        z.discriminatedUnion('kind', [
          edit('text', textValue),
          edit('image', imageValue),
          edit('video', videoValue),
          edit('link', linkValue),
        ])
      )
      .max(1000)
      .default([]),
    remove: z.array(z.object(target)).max(1000).default([]),
  }),
});

const listEdits = () =>
  PageEdit.find().sort({ page: 1, _id: 1 }).select('-_id page key kind original value').lean();

export const getPageEdits = asyncHandler(async (req, res) => ok(res, await listEdits()));

export const getPublicPageEdits = asyncHandler(async (req, res) => {
  // always revalidated (ETag), so published edits appear on the next page load
  res.set('Cache-Control', 'no-cache');
  return ok(res, await listEdits());
});

export const savePageEdits = asyncHandler(async (req, res) => {
  const { save, remove } = req.validated.body;
  const operations = [
    ...remove.map(({ page, key }) => ({ deleteOne: { filter: { page, key } } })),
    ...save.map(({ page, key, ...rest }) => ({
      updateOne: { filter: { page, key }, update: { $set: rest }, upsert: true },
    })),
  ];
  if (operations.length) await PageEdit.bulkWrite(operations);
  return ok(res, await listEdits(), 'Changes published');
});
