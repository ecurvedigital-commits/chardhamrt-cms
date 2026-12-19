import crypto from 'crypto';
import SiteSettings from '../models/SiteSettings.js';
import HomeConfig from '../models/HomeConfig.js';
import NavigationItem from '../models/NavigationItem.js';
import Package from '../models/Package.js';
import StoryItem from '../models/StoryItem.js';
import Partner from '../models/Partner.js';
import Certification from '../models/Certification.js';
import Faq from '../models/Faq.js';
import Testimonial from '../models/Testimonial.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';

export async function buildAggregatedHomePayload() {
  const [
    settings,
    homeConfig,
    navigation,
    packages,
    stories,
    partners,
    certifications,
    faqs,
    testimonials,
  ] = await Promise.all([
    SiteSettings.findOne({ singletonKey: 'default' }).lean(),
    HomeConfig.findOne({ singletonKey: 'default' }).lean(),
    NavigationItem.find({ show: true }).sort({ order: 1 }).lean(),
    Package.find({ isActive: true }).sort({ order: 1 }).lean(),
    StoryItem.find({ isActive: true }).sort({ order: 1 }).lean(),
    Partner.find({ isActive: true }).sort({ order: 1 }).lean(),
    Certification.find({ isActive: true }).sort({ order: 1 }).lean(),
    Faq.find({ isActive: true }).sort({ order: 1 }).lean(),
    Testimonial.find({ isActive: true }).sort({ order: 1 }).lean(),
  ]);

  const config = homeConfig || {};

  return {
    siteSettings: settings || {},
    navigation,
    hero: config.hero
      ? {
          ...config.hero,
          videos: (config.hero.videos || [])
            .filter((v) => v.isActive !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0)),
          mobileVideos: (config.hero.mobileVideos || [])
            .filter((v) => v.isActive !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0)),
        }
      : {},
    heroSlider: config.heroSlider
      ? {
          ...config.heroSlider,
          slides: (config.heroSlider.slides || []).filter((s) => s.isActive !== false),
        }
      : {},
    packagesSection: config.packagesSection || {},
    featuredPackages: packages.filter((p) => p.featuredOnHome),
    gridPackages: packages.filter((p) => p.showInGrid),
    allPackages: packages,
    trustSection: config.trustSection || {},
    storySection: {
      ...(config.storySection || {}),
      items: stories,
    },
    associatedSection: {
      ...(config.associatedSection || {}),
      partners,
    },
    certificationsSection: {
      ...(config.certificationsSection || {}),
      items: certifications,
    },
    faqSection: {
      ...(config.faqSection || {}),
      items: faqs,
    },
    testimonialsSection: {
      ...(config.testimonialsSection || {}),
      reviews: testimonials,
    },
    sacredFooter: config.sacredFooter || {},
    enquiryForm: config.enquiryForm || {},
  };
}

function sendCachedPublicJson(req, res, data) {
  const body = JSON.stringify({ success: true, data, message: 'Success' });
  const etag = `"${crypto.createHash('sha1').update(body).digest('hex')}"`;

  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.setHeader('ETag', etag);

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(200).send(body);
}

export const getPublicHome = asyncHandler(async (req, res) => {
  const payload = await buildAggregatedHomePayload();
  return sendCachedPublicJson(req, res, payload);
});

export const getPublicPackages = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }
  if (req.query.featured === 'true') {
    filter.featuredOnHome = true;
  }
  if (req.query.grid === 'true') {
    filter.showInGrid = true;
  }

  const packages = await Package.find(filter).sort({ order: 1 }).lean();
  return sendCachedPublicJson(req, res, packages);
});

export const getPublicPackageBySlug = asyncHandler(async (req, res) => {
  const pkg = await Package.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!pkg) {
    throw new AppError('Package not found.', 404);
  }
  return sendCachedPublicJson(req, res, pkg);
});

export const getPublicFaqs = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }
  const faqs = await Faq.find(filter).sort({ order: 1 }).lean();
  return sendCachedPublicJson(req, res, faqs);
});

export const getPublicTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ isActive: true }).sort({ order: 1 }).lean();
  return sendCachedPublicJson(req, res, testimonials);
});
