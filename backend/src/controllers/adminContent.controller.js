import { z } from 'zod';
import SiteSettings from '../models/SiteSettings.js';
import HomeConfig from '../models/HomeConfig.js';
import NavigationItem from '../models/NavigationItem.js';
import Package from '../models/Package.js';
import StoryItem from '../models/StoryItem.js';
import Partner from '../models/Partner.js';
import Certification from '../models/Certification.js';
import Faq from '../models/Faq.js';
import Testimonial from '../models/Testimonial.js';
import Enquiry from '../models/Enquiry.js';
import ApiKey from '../models/ApiKey.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';
import { buildAggregatedHomePayload } from './public.controller.js';
import { deleteFileByUrl } from '../services/storage.service.js';

export const reorderSchema = z.object({
  body: z.object({
    orderedIds: z.array(z.string().min(1)).min(1),
  }),
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    packagesCount,
    faqsCount,
    testimonialsCount,
    enquiriesTotal,
    enquiriesNew,
    storiesCount,
    partnersCount,
    certificationsCount,
    activeApiKeys,
    recentEnquiries,
  ] = await Promise.all([
    Package.countDocuments(),
    Faq.countDocuments(),
    Testimonial.countDocuments(),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'New' }),
    StoryItem.countDocuments(),
    Partner.countDocuments(),
    Certification.countDocuments(),
    ApiKey.countDocuments({ isActive: true }),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return ok(res, {
    counts: {
      packages: packagesCount,
      faqs: faqsCount,
      testimonials: testimonialsCount,
      enquiriesTotal,
      enquiriesNew,
      stories: storiesCount,
      partners: partnersCount,
      certifications: certificationsCount,
      activeApiKeys,
    },
    recentEnquiries,
  });
});

export const getPreviewHomeJson = asyncHandler(async (req, res) => {
  const payload = await buildAggregatedHomePayload();
  return ok(res, payload);
});

export const getSiteSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne({ singletonKey: 'default' });
  if (!settings) {
    settings = await SiteSettings.create({ singletonKey: 'default' });
  }
  return ok(res, settings);
});

export const updateSiteSettings = asyncHandler(async (req, res) => {
  const existing = await SiteSettings.findOne({ singletonKey: 'default' });
  const payload = req.body;

  if (existing) {
    if (payload.logo && existing.logo && payload.logo !== existing.logo) {
      await deleteFileByUrl(existing.logo);
    }
    if (payload.favicon && existing.favicon && payload.favicon !== existing.favicon) {
      await deleteFileByUrl(existing.favicon);
    }
    if (
      payload.seo?.ogImage &&
      existing.seo?.ogImage &&
      payload.seo.ogImage !== existing.seo.ogImage
    ) {
      await deleteFileByUrl(existing.seo.ogImage);
    }
  }

  const updated = await SiteSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    { $set: payload },
    { upsert: true, new: true, runValidators: true }
  );

  return ok(res, updated, 'Site settings updated');
});

export const getHomeConfig = asyncHandler(async (req, res) => {
  let config = await HomeConfig.findOne({ singletonKey: 'default' });
  if (!config) {
    config = await HomeConfig.create({ singletonKey: 'default' });
  }
  return ok(res, config);
});

export const updateHomeConfigSection = (sectionKey) =>
  asyncHandler(async (req, res) => {
    const updated = await HomeConfig.findOneAndUpdate(
      { singletonKey: 'default' },
      { $set: { [sectionKey]: req.body } },
      { upsert: true, new: true, runValidators: true }
    );
    return ok(res, updated[sectionKey], `${sectionKey} updated`);
  });

export function createCrudHandlers(Model, label, mediaFields = []) {
  return {
    list: asyncHandler(async (req, res) => {
      const items = await Model.find().sort({ order: 1, createdAt: 1 }).lean();
      return ok(res, items);
    }),

    create: asyncHandler(async (req, res) => {
      const count = await Model.countDocuments();
      const doc = await Model.create({
        ...req.body,
        order: req.body.order ?? count,
      });
      return ok(res, doc, `${label} created`, 201);
    }),

    update: asyncHandler(async (req, res) => {
      const existing = await Model.findById(req.params.id);
      if (!existing) {
        throw new AppError(`${label} not found.`, 404);
      }

      for (const field of mediaFields) {
        if (req.body[field] && existing[field] && req.body[field] !== existing[field]) {
          await deleteFileByUrl(existing[field]);
        }
      }

      Object.assign(existing, req.body);
      await existing.save();
      return ok(res, existing, `${label} updated`);
    }),

    remove: asyncHandler(async (req, res) => {
      const existing = await Model.findByIdAndDelete(req.params.id);
      if (!existing) {
        throw new AppError(`${label} not found.`, 404);
      }

      for (const field of mediaFields) {
        if (existing[field]) {
          await deleteFileByUrl(existing[field]);
        }
      }

      return ok(res, { id: existing._id }, `${label} deleted`);
    }),

    reorder: asyncHandler(async (req, res) => {
      const { orderedIds } = req.validated.body;
      const ops = orderedIds.map((id, idx) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { order: idx } },
        },
      }));
      await Model.bulkWrite(ops);
      const items = await Model.find().sort({ order: 1, createdAt: 1 }).lean();
      return ok(res, items, `${label} order updated`);
    }),
  };
}

export const navigationCrud = createCrudHandlers(NavigationItem, 'Navigation item');
export const packageCrud = createCrudHandlers(Package, 'Package', ['image']);
export const storyCrud = createCrudHandlers(StoryItem, 'Story item', ['mediaUrl', 'posterUrl']);
export const partnerCrud = createCrudHandlers(Partner, 'Partner', ['logo']);
export const certificationCrud = createCrudHandlers(Certification, 'Certification', ['image']);
export const faqCrud = createCrudHandlers(Faq, 'FAQ');
export const testimonialCrud = createCrudHandlers(Testimonial, 'Testimonial', ['avatar']);
