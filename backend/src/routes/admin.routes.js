import { Router } from 'express';
import { requireAuth, requirePasswordChanged } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { handleSingleUpload } from '../middleware/upload.middleware.js';
import { uploadMedia } from '../controllers/upload.controller.js';
import {
  createApiKey,
  createApiKeySchema,
  listApiKeys,
  revokeApiKey,
  rotateApiKey,
} from '../controllers/apiKey.controller.js';
import {
  deleteEnquiry,
  exportEnquiriesCsv,
  listEnquiries,
  updateEnquiry,
  updateEnquirySchema,
} from '../controllers/enquiry.controller.js';
import {
  certificationCrud,
  faqCrud,
  getDashboardStats,
  getHomeConfig,
  getPreviewHomeJson,
  getSiteSettings,
  navigationCrud,
  packageCrud,
  partnerCrud,
  reorderSchema,
  storyCrud,
  testimonialCrud,
  updateHomeConfigSection,
  updateSiteSettings,
} from '../controllers/adminContent.controller.js';

import { getPageEdits, savePageEdits, savePageEditsSchema } from '../controllers/pageEdit.controller.js';
import { syncGoogleReviews } from '../controllers/googleReviews.controller.js';
import {
  brochureBodySchema,
  brochureUpdateSchema,
  createBrochure,
  deleteBrochure,
  listBrochures,
  reorderBrochures,
  updateBrochure,
} from '../controllers/brochure.controller.js';
import {
  galleryBodySchema,
  galleryCrud,
  galleryUpdateSchema,
} from '../controllers/gallery.controller.js';

const router = Router();

// Protect all /api/admin/* routes with JWT + forced password change check
router.use(requireAuth, requirePasswordChanged);

// Dashboard & Preview
router.get('/dashboard', getDashboardStats);
router.get('/preview/home', getPreviewHomeJson);

// Visual Site Editor
router.get('/page-edits', getPageEdits);
router.put('/page-edits', validate(savePageEditsSchema), savePageEdits);

// Media upload
router.post('/upload', handleSingleUpload, uploadMedia);

// Site Settings (singleton)
router.get('/site-settings', getSiteSettings);
router.put('/site-settings', updateSiteSettings);

// HomeConfig (singleton & per-section updates)
router.get('/home-config', getHomeConfig);
router.put('/home-config/hero', updateHomeConfigSection('hero'));
router.put('/home-config/hero-slider', updateHomeConfigSection('heroSlider'));
router.put('/home-config/packages-section', updateHomeConfigSection('packagesSection'));
router.put('/home-config/trust-section', updateHomeConfigSection('trustSection'));
router.put('/home-config/story-section', updateHomeConfigSection('storySection'));
router.put('/home-config/associated-section', updateHomeConfigSection('associatedSection'));
router.put('/home-config/certifications-section', updateHomeConfigSection('certificationsSection'));
router.put('/home-config/faq-section', updateHomeConfigSection('faqSection'));
router.put('/home-config/testimonials-section', updateHomeConfigSection('testimonialsSection'));
router.put('/home-config/sacred-footer', updateHomeConfigSection('sacredFooter'));
router.put('/home-config/enquiry-form', updateHomeConfigSection('enquiryForm'));

function mountCrud(basePath, crud) {
  router.get(basePath, crud.list);
  router.post(basePath, crud.create);
  router.patch(`${basePath}/reorder`, validate(reorderSchema), crud.reorder);
  router.put(`${basePath}/:id`, crud.update);
  router.delete(`${basePath}/:id`, crud.remove);
}

mountCrud('/navigation', navigationCrud);
mountCrud('/packages', packageCrud);
mountCrud('/stories', storyCrud);
// Gallery (photos & videos with optional captions/categories)
router.get('/gallery', galleryCrud.list);
router.post('/gallery', validate(galleryBodySchema), galleryCrud.create);
router.patch('/gallery/reorder', validate(reorderSchema), galleryCrud.reorder);
router.put('/gallery/:id', validate(galleryUpdateSchema), galleryCrud.update);
router.delete('/gallery/:id', galleryCrud.remove);
mountCrud('/partners', partnerCrud);
mountCrud('/certifications', certificationCrud);
mountCrud('/faqs', faqCrud);
mountCrud('/testimonials', testimonialCrud);
router.post('/testimonials/sync-google', syncGoogleReviews);

// Enquiries
router.get('/enquiries', listEnquiries);
router.get('/enquiries/export', exportEnquiriesCsv);
router.put('/enquiries/:id', validate(updateEnquirySchema), updateEnquiry);
router.delete('/enquiries/:id', deleteEnquiry);

// Itinerary Brochures (PDF uploads)
router.get('/brochures', listBrochures);
router.post('/brochures', validate(brochureBodySchema), createBrochure);
router.patch('/brochures/reorder', validate(reorderSchema), reorderBrochures);
router.put('/brochures/:id', validate(brochureUpdateSchema), updateBrochure);
router.delete('/brochures/:id', deleteBrochure);

// API Keys
router.get('/api-keys', listApiKeys);
router.post('/api-keys', validate(createApiKeySchema), createApiKey);
router.post('/api-keys/:id/revoke', revokeApiKey);
router.post('/api-keys/:id/rotate', rotateApiKey);

export default router;
