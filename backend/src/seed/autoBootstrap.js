import SiteSettings from '../models/SiteSettings.js';
import HomeConfig from '../models/HomeConfig.js';
import NavigationItem from '../models/NavigationItem.js';
import Package from '../models/Package.js';
import Brochure from '../models/Brochure.js';
import StoryItem from '../models/StoryItem.js';
import Partner from '../models/Partner.js';
import Certification from '../models/Certification.js';
import Faq from '../models/Faq.js';
import Testimonial from '../models/Testimonial.js';
import { DEFAULT_BROCHURES } from './defaultBrochures.js';

const DEFAULT_PARTNERS = [
  { name: 'Uttarakhand Tourism', subtitle: 'Tourism Partner', logo: 'https://i.pinimg.com/736x/5b/ee/86/5bee8683469b0794f51c28c94131595a.jpg', link: 'https://uttarakhandtourism.gov.in', order: 0, isActive: true },
  { name: 'Incredible India', subtitle: 'India Tourism', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Ministry_of_Tourism_India.svg/3840px-Ministry_of_Tourism_India.svg.png', link: 'https://www.incredibleindia.org', order: 1, isActive: true },
  { name: 'IRCTC', subtitle: 'Railway Tourism', logo: 'https://cdn.brandfetch.io/idDiwyngXU/w/800/h/800/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1764020728736', link: 'https://www.irctc.co.in', order: 2, isActive: true },
  { name: 'Ministry of Tourism', subtitle: 'Government of India', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Ministry_of_Tourism_India.svg/3840px-Ministry_of_Tourism_India.svg.png', link: 'https://tourism.gov.in', order: 3, isActive: true },
  { name: 'GMVN', subtitle: 'Uttarakhand Tourism', logo: '', link: 'https://gmvnonline.com', order: 4, isActive: true },
  { name: 'Government of Uttarakhand', subtitle: 'State Government', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Seal_of_Uttarakhand.svg', link: 'https://uk.gov.in', order: 5, isActive: true },
  { name: 'Tourist Care', subtitle: 'Uttarakhand', logo: '', link: 'https://registrationandtouristcare.uk.gov.in', order: 6, isActive: true },
  { name: 'Travel Network', subtitle: 'Associated Partner', logo: '', link: '', order: 7, isActive: true },
];

const DEFAULT_CERTIFICATIONS = [
  { title: 'Uttarakhand Tourism Registered', subtitle: 'Reg. UTTR/HARIDWAR/08-2017/000852', image: 'https://chardhamrt.com/certifications/certificate8.jpg', order: 0, isActive: true },
  { title: 'Official Certificate 1', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate1.jpeg', order: 1, isActive: true },
  { title: 'Official Certificate 2', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate2.jpeg', order: 2, isActive: true },
  { title: 'Official Certificate 3', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate3.jpeg', order: 3, isActive: true },
  { title: 'Official Certificate 4', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate4.jpeg', order: 4, isActive: true },
  { title: 'Official Certificate 5', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate5.jpeg', order: 5, isActive: true },
  { title: 'Official Certificate 6', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate6.jpeg', order: 6, isActive: true },
  { title: 'Official Certificate 7', subtitle: 'Government of Uttarakhand', image: 'https://chardhamrt.com/certifications/certificate7.jpeg', order: 7, isActive: true },
];

const DEFAULT_STORIES = [
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath%20Temple.jpg', caption: 'Kedarnath Temple', category: 'Kedarnath', order: 0, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath%20temple%20view.jpg', caption: 'Kedarnath Dham', category: 'Kedarnath', order: 1, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath%20Temple%20with%20Snow%20Covered%20Mountains%20in%20Background.jpg', caption: 'Kedarnath Yatra', category: 'Kedarnath', order: 2, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Temple%20-%20OCT%202014.jpg', caption: 'Badrinath Temple', category: 'Badrinath', order: 3, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Dham.jpg', caption: 'Badrinath Dham', category: 'Badrinath', order: 4, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Temple%20Scenic%20View.jpg', caption: 'Badrinath Temple View', category: 'Badrinath', order: 5, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple.jpg', caption: 'Gangotri Temple', category: 'Gangotri', order: 6, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple%20front%20view%20WTK20150915-IMG%200517.jpg', caption: 'Gangotri Dham', category: 'Gangotri', order: 7, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple%20in%20evening%20WTK20150915-DSC%204123.jpg', caption: 'Gangotri Yatra', category: 'Gangotri', order: 8, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20Temple.jpg', caption: 'Yamunotri Temple', category: 'Yamunotri', order: 9, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20shrine.jpg', caption: 'Yamunotri Shrine', category: 'Yamunotri', order: 10, isActive: true },
  { mediaType: 'image', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20temple%20and%20ashram.jpg', caption: 'Yamunotri Temple & Ashram', category: 'Yamunotri', order: 11, isActive: true },
];

const DEFAULT_PACKAGES = [
  { title: 'Kedarnath Yatra Package', slug: 'kedarnath-yatra-5d-4n', code: 'KD', category: 'Kedarnath & Badrinath', badge: 'Popular', duration: { days: 5, nights: 4 }, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful%20Kedarnath.jpg', shortDescription: 'Sacred journey to Shri Kedarnath Dham from Haridwar.', pageLink: 'kedernath.html', featuredOnHome: true, showInGrid: true, order: 0, isActive: true },
  { title: 'Badrinath Yatra Package', slug: 'badrinath-yatra-4d-3n', code: 'BD', category: 'Kedarnath & Badrinath', badge: 'Popular', duration: { days: 4, nights: 3 }, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Temple%20Side%20View.jpg', shortDescription: 'Visit the sacred abode of Lord Vishnu at Badrinath.', pageLink: 'badrinath.html', featuredOnHome: true, showInGrid: true, order: 1, isActive: true },
  { title: 'Gangotri Dham Yatra', slug: 'gangotri-yatra-4d-3n', code: 'GT', category: 'Gangotri & Yamunotri', badge: 'Special', duration: { days: 4, nights: 3 }, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple.jpg', shortDescription: 'Seek blessings at the origin of holy River Ganga.', pageLink: 'gangotri.html', featuredOnHome: true, showInGrid: true, order: 2, isActive: true },
  { title: 'Yamunotri Dham Yatra', slug: 'yamunotri-yatra-3d-2n', code: 'YT', category: 'Gangotri & Yamunotri', badge: 'Special', duration: { days: 3, nights: 2 }, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20temple%20and%20ashram.jpg', shortDescription: 'Holy shrine of Goddess Yamuna in Garhwal Himalayas.', pageLink: 'yamunotri.html', featuredOnHome: true, showInGrid: true, order: 3, isActive: true },
  { title: 'Complete Char Dham Yatra', slug: 'complete-char-dham-12d-11n', code: 'CD', category: 'Complete Char Dham', badge: 'Best Seller', duration: { days: 12, nights: 11 }, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/The%20kedarnath%20temple%20and%20himalyas%20.jpg', shortDescription: 'Complete 4-Dham circuit with stays, meals & transport.', pageLink: 'complete_chardham.html', featuredOnHome: true, showInGrid: true, order: 4, isActive: true },
  { title: 'Premium Char Dham Yatra', slug: 'premium-char-dham-10d-9n', code: 'PC', category: 'Complete Char Dham', badge: 'Premium', duration: { days: 10, nights: 9 }, image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop', shortDescription: 'Comfortable 9N/10D Char Dham Yatra package.', pageLink: 'chardham_10days.html', featuredOnHome: true, showInGrid: true, order: 5, isActive: true },
  { title: 'Do Dham Yatra (Kedarnath & Badrinath)', slug: 'do-dham-kedarnath-badrinath-6d-5n', code: 'DD', category: 'Kedarnath & Badrinath', badge: 'Popular', duration: { days: 6, nights: 5 }, image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&auto=format&fit=crop', shortDescription: 'Most popular 2-Dham tour covering Kedarnath & Badrinath.', pageLink: 'keder_badri.html', featuredOnHome: false, showInGrid: true, order: 6, isActive: true },
  { title: 'Char Dham Helicopter Yatra', slug: 'char-dham-helicopter-5d-4n', code: 'CH', category: 'Helicopter', badge: 'VIP', duration: { days: 5, nights: 4 }, image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&auto=format&fit=crop', shortDescription: 'Fast, comfortable helicopter darshan across all 4 Dhams.', pageLink: 'chardham_heli.html', featuredOnHome: false, showInGrid: true, order: 7, isActive: true },
];

const DEFAULT_FAQS = [
  { question: 'When do the Char Dham temples open and close in 2026?', answerParagraphs: ['The Char Dham shrines traditionally open every year around Akshaya Tritiya in late April or early May and remain open until October/November.'], category: 'General', order: 0, isActive: true },
  { question: 'Is biometric Yatra registration mandatory?', answerParagraphs: ['Yes, Uttarakhand Government tourist registration is mandatory for all Char Dham pilgrims. Our team assists you with registration.'], category: 'Registration', order: 1, isActive: true },
  { question: 'Are helicopter tickets available for Kedarnath and Char Dham?', answerParagraphs: ['Yes, we offer curated Do Dham and Char Dham Helicopter packages with VIP darshan assistance.'], category: 'Helicopter', order: 2, isActive: true },
];

const DEFAULT_NAV = [
  { label: 'Home', url: 'index.html', children: [], show: true, order: 0 },
  { label: 'Char Dham Package', url: 'chardham.html', children: [], show: true, order: 1 },
  { label: 'Helicopter Packages', url: 'chardham_heli.html', children: [], show: true, order: 2 },
  { label: 'About Us', url: 'about_us.html', children: [], show: true, order: 3 },
  { label: 'Contact Us', url: 'contact_us.html', children: [], show: true, order: 4 },
  { label: 'Reviews', url: 'review.html', children: [], show: true, order: 5 },
];

const DEFAULT_TESTIMONIAL = {
  name: 'HITESH TANNA',
  city: 'Google Reviewer',
  avatar: '',
  rating: 5,
  source: 'Google Reviews',
  timeAgo: '2 years ago',
  packageTaken: 'Char Dham Yatra',
  reviewTitle: 'Comfortable and memorable Char Dham journey',
  reviewBody: 'We appreciate Gautambhai and Rajubhai of RTT for making our spiritual journey of chardham really very exiting, comfortable and memorable. We appreciate their arrangements of all the hotels stay very comfortable, neat and clean.',
  verified: true,
  destinationTag: 'Chardham Yatra',
  order: 0,
  isActive: true,
};

const LIVE_BROCHURE_PDFS = {
  '/chardham_english.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-9n-10d.pdf', originalName: 'char-dham-yatra-9n-10d.pdf', fileSize: 2086666, duration: '9 Nights / 10 Days' },
  '/chardham.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-9n-10d.pdf', originalName: 'char-dham-yatra-9n-10d.pdf', fileSize: 2086666, duration: '9 Nights / 10 Days' },
  '/gujrati.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-9n-10d.pdf', originalName: 'char-dham-yatra-9n-10d.pdf', fileSize: 2086666, duration: '9 Nights / 10 Days' },
  '/chardham_10days.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-9n-10d.pdf', originalName: 'char-dham-yatra-9n-10d.pdf', fileSize: 2086666, duration: '9 Nights / 10 Days' },
  '/complete_chardham.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-11n-12d.pdf', originalName: 'char-dham-yatra-11n-12d.pdf', fileSize: 2170552, duration: '11 Nights / 12 Days' },
  '/family_yartra.html': { pdfUrl: 'https://chardhamrt.com/brochures/char-dham-yatra-11n-12d.pdf', originalName: 'char-dham-yatra-11n-12d.pdf', fileSize: 2170552, duration: '11 Nights / 12 Days' },
  '/keder_badri.html': { pdfUrl: 'https://chardhamrt.com/brochures/do-dham-yatra-5n-6d.pdf', originalName: 'do-dham-yatra-5n-6d.pdf', fileSize: 1897922, duration: '5 Nights / 6 Days' },
  '/nepal.html': { pdfUrl: 'https://chardhamrt.com/brochures/nepal-tour-9n-10d.pdf', originalName: 'nepal-tour-9n-10d.pdf', fileSize: 1310720, duration: '9 Nights / 10 Days' },
};

export async function ensureDatabaseSeeded() {
  try {
    if ((await SiteSettings.countDocuments()) === 0) {
      await SiteSettings.create({
        singletonKey: 'default',
        brandName: 'Raghuvanshi Travels',
        phone: '+917500311774',
        whatsappNumber: '917500311774',
        whatsappDefaultMessage: 'Namaste! I would like to enquire about Char Dham Yatra 2026 packages.',
        email: 'info@chardhamrt.com',
        officeAddress: 'Haridwar, Uttarakhand - 249401, India',
        footerText: 'Raghuvanshi Travels is a premier Uttarakhand pilgrimage and holiday specialist based in Haridwar.',
        copyright: '© 2026 Raghuvanshi Travels (chardhamrt.com). All Rights Reserved.',
      });
      console.log('[Bootstrap] Seeded SiteSettings');
    }

    if ((await HomeConfig.countDocuments()) === 0) {
      await HomeConfig.create({
        singletonKey: 'default',
        hero: {
          eyebrow: 'Haridwar’s Trusted Yatra Partner • 2026 Bookings Open',
          heading: 'Sacred Char Dham Yatra 2026',
          subheading: 'Experience divine blessings with comfortable stays, reliable transport, and 24/7 assistance.',
          videos: [
            { title: 'Char Dham Journey 1', videoUrl: 'https://chardhamrt.com/videos/banner_video1.mp4', order: 0, isActive: true },
            { title: 'Char Dham Journey 2', videoUrl: 'https://chardhamrt.com/videos/banner_video2.mp4', order: 1, isActive: true },
          ],
          mobileVideos: [
            { title: 'Mobile Hero Video 1', videoUrl: 'https://chardhamrt.com/videos/mobile_video1.mp4', order: 0, isActive: true },
            { title: 'Mobile Hero Video 2', videoUrl: 'https://chardhamrt.com/videos/mobile_video2.mp4', order: 1, isActive: true },
          ],
          quickLinks: [
            { label: 'Kedarnath', link: '/kedarnath', icon: 'temple' },
            { label: 'Chopta', link: '/tungnath', icon: 'temple' },
            { label: 'Ayodhya', link: '/ayodhya', icon: 'temple' },
            { label: 'Varanasi', link: '/varanasi', icon: 'temple' },
            { label: 'Nepal', link: '/nepal', icon: 'temple' },
            { label: 'Dubai', link: '/dubai', icon: 'temple' },
          ],
        },
        heroSlider: {
          eyebrow: 'EXPLORE THE DIVINE JOURNEY',
          heading: 'Your Perfect Char Dham Yatra',
          subheading: 'Explore Kedarnath, Badrinath, Gangotri and Yamunotri with memorable pilgrimage experiences.',
          slides: [
            { image: 'https://chardhamrt.com/images/slide1.png', title: 'Kedarnath Dham', number: '01', isActive: true },
            { image: 'https://chardhamrt.com/images/slide2.png', title: 'Badrinath Dham', number: '02', isActive: true },
            { image: 'https://chardhamrt.com/images/slide3.png', title: 'Gangotri Dham', number: '03', isActive: true },
            { image: 'https://chardhamrt.com/images/slide4.png', title: 'Yamunotri Dham', number: '04', isActive: true },
            { image: 'https://chardhamrt.com/images/slide5.png', title: 'Kedarnath Temple', number: '05', isActive: true },
            { image: 'https://chardhamrt.com/images/slide6.png', title: 'Badrinath Temple', number: '06', isActive: true },
          ],
        },
        testimonialsSection: {
          eyebrow: 'TRAVELLER STORIES',
          heading: 'Experiences That Speak For Us',
          subheading: 'Rated 4.6 stars by families, senior citizens, and group travellers across India.',
          ratingSummary: { overall: 4.6, totalReviews: 153, source: 'Google Reviews', stars: { five: 80, four: 10, three: 4, two: 2, one: 4 } },
          badgePoints: ['Verified Pilgrim Reviews', 'Dedicated Tour Coordinator'],
        },
      });
      console.log('[Bootstrap] Seeded HomeConfig');
    }

    if ((await NavigationItem.countDocuments()) === 0) {
      await NavigationItem.insertMany(DEFAULT_NAV);
      console.log('[Bootstrap] Seeded Navigation');
    }

    if ((await Package.countDocuments()) === 0) {
      await Package.insertMany(DEFAULT_PACKAGES);
      console.log('[Bootstrap] Seeded Packages (8)');
    }

    if ((await Brochure.countDocuments()) === 0) {
      await Brochure.insertMany(
        DEFAULT_BROCHURES.map((b) => {
          const live = LIVE_BROCHURE_PDFS[b.routePath];
          return {
            ...b,
            duration: live?.duration || b.duration,
            pdfUrl: live?.pdfUrl || '',
            originalName: live?.originalName || '',
            fileSize: live?.fileSize || 0,
            isActive: true,
          };
        })
      );
      console.log('[Bootstrap] Seeded Brochures (25)');
    } else {
      // Backfill already-hosted PDF URLs on brochures that still have no PDF attached
      let patched = 0;
      for (const [routePath, live] of Object.entries(LIVE_BROCHURE_PDFS)) {
        const res = await Brochure.updateOne(
          { routePath, $or: [{ pdfUrl: '' }, { pdfUrl: { $exists: false } }] },
          { $set: { pdfUrl: live.pdfUrl, originalName: live.originalName, fileSize: live.fileSize, duration: live.duration } }
        );
        if (res.modifiedCount > 0) patched += 1;
      }
      if (patched > 0) {
        console.log(`[Bootstrap] Attached live PDF URLs to ${patched} existing brochures`);
      }
    }

    // Ensure the 8-day Do Dham brochure entry also exists
    const doDham8 = await Brochure.findOne({ routePath: '/keder_badri.html?days=8' }).lean();
    if (!doDham8) {
      await Brochure.create({
        title: 'Do Dham (Kedarnath & Badrinath) — 8 Days',
        category: 'Char Dham & Do Dham',
        duration: '7 Nights / 8 Days',
        routePath: '/keder_badri.html?days=8',
        pdfUrl: 'https://chardhamrt.com/brochures/do-dham-yatra-7n-8d.pdf',
        originalName: 'do-dham-yatra-7n-8d.pdf',
        fileSize: 1981808,
        sortOrder: 26,
        isActive: true,
      });
      console.log('[Bootstrap] Added Do Dham 8 Days PDF brochure');
    }

    if ((await StoryItem.countDocuments()) === 0) {
      await StoryItem.insertMany(DEFAULT_STORIES);
      console.log('[Bootstrap] Seeded StoryItems (12)');
    }

    if ((await Partner.countDocuments()) === 0) {
      await Partner.insertMany(DEFAULT_PARTNERS);
      console.log('[Bootstrap] Seeded Partners (8)');
    }

    if ((await Certification.countDocuments()) === 0) {
      await Certification.insertMany(DEFAULT_CERTIFICATIONS);
      console.log('[Bootstrap] Seeded Certifications (8)');
    }

    if ((await Faq.countDocuments()) === 0) {
      await Faq.insertMany(DEFAULT_FAQS);
      console.log('[Bootstrap] Seeded FAQs');
    }

    if ((await Testimonial.countDocuments()) === 0) {
      await Testimonial.create(DEFAULT_TESTIMONIAL);
      console.log('[Bootstrap] Seeded Testimonials');
    }
  } catch (err) {
    console.warn('[Bootstrap] Auto-seed skipped/failed:', err.message);
  }
}
