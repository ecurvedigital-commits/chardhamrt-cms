import { Router } from 'express';
import {
  getPublicFaqs,
  getPublicHome,
  getPublicPackageBySlug,
  getPublicPackages,
  getPublicTestimonials,
} from '../controllers/public.controller.js';
import { createEnquirySchema, submitPublicEnquiry } from '../controllers/enquiry.controller.js';
import { getPublicPageEdits } from '../controllers/pageEdit.controller.js';
import { getPublicBrochures } from '../controllers/brochure.controller.js';
import { getPublicGallery } from '../controllers/gallery.controller.js';
import { requireApiKey } from '../middleware/apiKey.middleware.js';
import { publicEnquiryLimiter, publicReadLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

// All public routes require a valid x-api-key header
router.use(requireApiKey);

router.get('/home', publicReadLimiter, getPublicHome);
router.get('/page-edits', publicReadLimiter, getPublicPageEdits);
router.get('/brochures', publicReadLimiter, getPublicBrochures);
router.get('/gallery', publicReadLimiter, getPublicGallery);
router.get('/packages', publicReadLimiter, getPublicPackages);
router.get('/packages/:slug', publicReadLimiter, getPublicPackageBySlug);
router.get('/faqs', publicReadLimiter, getPublicFaqs);
router.get('/testimonials', publicReadLimiter, getPublicTestimonials);

router.post(
  '/enquiries',
  publicEnquiryLimiter,
  validate(createEnquirySchema),
  submitPublicEnquiry
);

export default router;
