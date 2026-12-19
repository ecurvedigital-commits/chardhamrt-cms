import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { assertProductionSecurity } from '../utils/passwordPolicy.js';
import { hashApiKey } from '../middleware/apiKey.middleware.js';
import AdminUser from '../models/AdminUser.js';
import ApiKey from '../models/ApiKey.js';
import SiteSettings from '../models/SiteSettings.js';
import HomeConfig from '../models/HomeConfig.js';
import NavigationItem from '../models/NavigationItem.js';
import Package from '../models/Package.js';
import StoryItem from '../models/StoryItem.js';
import Partner from '../models/Partner.js';
import Certification from '../models/Certification.js';
import Faq from '../models/Faq.js';
import Testimonial from '../models/Testimonial.js';

async function seed() {
  assertProductionSecurity(env);
  await connectDB();

  console.log('[Seed] Starting database seed...');

  // 1. Admin User
  const existingAdmin = await AdminUser.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await AdminUser.create({
      email: env.adminEmail.toLowerCase(),
      passwordHash,
      // Simple default password is allowed locally; production always forces a change
      mustChangePassword: env.isProd,
      isActive: true,
    });
    console.log(`[Seed] Created admin user: ${env.adminEmail} (mustChangePassword: ${env.isProd})`);
  } else {
    console.log(`[Seed] Admin user already exists: ${existingAdmin.email}`);
  }

  // 2. Default API Key (print once if created)
  const existingKeys = await ApiKey.countDocuments();
  if (existingKeys === 0) {
    const rawKey = `cdrt_live_${crypto.randomBytes(32).toString('hex')}`;
    await ApiKey.create({
      name: 'Default Website Key',
      keyPrefix: rawKey.slice(0, 12),
      keyHash: hashApiKey(rawKey),
      allowedOrigins: env.corsOrigins,
      isActive: true,
    });
    console.log('=================================================================');
    console.log('[Seed] CREATED DEFAULT PUBLIC API KEY (SAVE THIS NOW - SHOWN ONCE):');
    console.log(`       ${rawKey}`);
    console.log('=================================================================');
  }

  // 3. SiteSettings (singleton)
  await SiteSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    {
      $setOnInsert: {
        singletonKey: 'default',
        brandName: 'Raghuvanshi Travels',
        logo: 'images/logo.png',
        favicon: 'images/favicon.png',
        phone: '+917500311774',
        whatsappNumber: '917500311774',
        whatsappDefaultMessage:
          'Namaste! I would like to enquire about Char Dham Yatra 2026 packages.',
        email: 'info@chardhamrt.com',
        officeAddress: 'Haridwar, Uttarakhand - 249401, India',
        footerText:
          'Raghuvanshi Travels is a premier Uttarakhand pilgrimage and holiday specialist based in Haridwar, offering curated Char Dham, Do Dham, and Helicopter Yatra tours.',
        copyright: '© 2026 Raghuvanshi Travels (chardhamrt.com). All Rights Reserved.',
        socialLinks: {
          facebook: 'https://facebook.com/chardhamrt',
          instagram: 'https://instagram.com/chardhamrt',
          youtube: 'https://youtube.com/@chardhamrt',
          twitter: '',
        },
        seo: {
          title: 'Char Dham Yatra 2026 | Raghuvanshi Travels Haridwar',
          description:
            'Book trusted Char Dham Yatra, Do Dham, Kedarnath, Badrinath & Helicopter packages from Haridwar and Delhi with Raghuvanshi Travels.',
          ogImage: 'images/og-chardham.jpg',
        },
      },
    },
    { upsert: true, new: true }
  );

  // 4. HomeConfig (singleton)
  await HomeConfig.findOneAndUpdate(
    { singletonKey: 'default' },
    {
      $setOnInsert: {
        singletonKey: 'default',
        hero: {
          eyebrow: 'Haridwar’s Trusted Yatra Partner • 2026 Bookings Open',
          heading: 'Sacred Char Dham Yatra 2026',
          subheading:
            'Embark on a spiritually fulfilling journey to Yamunotri, Gangotri, Kedarnath & Badrinath with comfortable stays, verified vehicles, and 24/7 on-ground assistance.',
          ctas: [
            { label: 'Explore Packages', link: '#packages', variant: 'primary' },
            { label: 'Enquire Now', link: '#enquiry', variant: 'secondary' },
          ],
          videos: [
            {
              title: 'Char Dham Divine Journey 1',
              videoUrl: 'videos/banner_video1.mp4',
              posterUrl: 'images/hero-poster1.jpg',
              order: 0,
              isActive: true,
            },
            {
              title: 'Char Dham Divine Journey 2',
              videoUrl: 'videos/banner_video2.mp4',
              posterUrl: 'images/hero-poster2.jpg',
              order: 1,
              isActive: true,
            },
          ],
          quickLinks: [
            { label: 'Kedarnath', link: 'kedernath.html', icon: 'temple' },
            { label: 'Chopta', link: 'tungnath.html', icon: 'mountain' },
            { label: 'Ayodhya', link: 'ayodhya.html', icon: 'sparkles' },
            { label: 'Varanasi', link: 'varanshi.html', icon: 'flame' },
            { label: 'Nepal', link: 'nepal.html', icon: 'globe' },
            { label: 'Dubai', link: 'dubai.html', icon: 'plane' },
          ],
        },
        heroSlider: {
          eyebrow: 'Four Holy Abodes',
          heading: 'Your Perfect Char Dham Yatra',
          subheading:
            'Discover the divine circuit of Uttarakhand with thoughtfully paced itineraries for families and senior citizens.',
          slides: [
            { image: 'images/yamunotri-slide.jpg', title: 'Yamunotri Dham', number: '01', isActive: true },
            { image: 'images/gangotri-slide.jpg', title: 'Gangotri Dham', number: '02', isActive: true },
            { image: 'images/kedarnath-slide.jpg', title: 'Kedarnath Dham', number: '03', isActive: true },
            { image: 'images/badrinath-slide.jpg', title: 'Badrinath Dham', number: '04', isActive: true },
          ],
        },
        packagesSection: {
          eyebrow: 'Curated Itineraries',
          heading: 'Popular Yatra Packages',
          subheading:
            'Transparent pricing, clean hotels, and experienced mountain drivers from Haridwar, Rishikesh & Delhi.',
          filterTabs: [
            'All',
            'Complete Char Dham',
            'Kedarnath & Badrinath',
            'Gangotri & Yamunotri',
            'Helicopter',
          ],
          viewAllLink: 'chardham.html',
          gridEyebrow: 'Season 2026',
          gridHeading: '2026 Yatra Packages',
          gridSubheading:
            'Reserve your 2026 Char Dham dates early for best hotel availability and registration support.',
        },
        trustSection: {
          eyebrow: 'Why Raghuvanshi Travels',
          heading: 'Travel With Confidence',
          paragraph:
            'Based in Haridwar, Raghuvanshi Travels brings years of Himalayan pilgrimage expertise. From biometric Yatra registration to hygienic vegetarian meals and senior-friendly stays, every detail is handled with care.',
          checklistPoints: [
            'Government-registered tour operator with verified mountain fleet & experienced drivers',
            'Handpicked clean hotels near temples with pure vegetarian meals included',
            'Dedicated 24/7 Haridwar ground support & assistance with Yatra registration',
          ],
          ctaLabel: 'Plan Your Yatra',
          ctaLink: '#enquiry',
          responsibilityText: 'Your Journey, Our Responsibility',
          stats: [
            { value: '15,000+', label: 'Happy Pilgrims', icon: 'users' },
            { value: '4.9/5', label: 'Google Rating', icon: 'star' },
            { value: '12+ Yrs', label: 'Yatra Experience', icon: 'award' },
            { value: '24/7', label: 'On-Ground Support', icon: 'headphones' },
          ],
        },
        storySection: {
          heading: 'Our Story For Chardham',
          subheading:
            'Real moments of devotion, Himalayan vistas, and joyful pilgrim groups across all four Dhams.',
          filterTabs: [
            'All',
            'Char Dham',
            'Do Dham',
            'Kedarnath',
            'Badrinath',
            'Gangotri',
            'Yamunotri',
          ],
        },
        associatedSection: {
          eyebrow: 'Our Network',
          heading: 'Associated With',
          subheading: 'Working alongside trusted hospitality, aviation, and tourism partners.',
          bottomTagline: 'Trusted Partnerships Across Uttarakhand & India',
        },
        certificationsSection: {
          eyebrow: 'Verified Credentials',
          heading: 'Certifications & Registrations',
          subheading:
            'Compliant with Uttarakhand Tourism, Ministry of MSME, and regional transport standards.',
          bottomTagline: '100% Registered & Authorized Haridwar Travel Agency',
        },
        faqSection: {
          eyebrow: 'Pilgrim Guide',
          heading: 'Frequently Asked Questions',
          intro:
            'Everything you need to know about Char Dham Yatra 2026 registration, weather, helicopter tickets, and accommodation.',
          emptyStateMessage: 'No FAQs found for the selected category.',
          categories: ['General', 'Travel', 'Helicopter', 'Stay & Food', 'Registration'],
        },
        testimonialsSection: {
          eyebrow: 'Pilgrim Voices',
          heading: 'Experiences That Speak For Us',
          subheading:
            'Rated 4.9 stars by families, senior citizens, and group travellers across India.',
          ratingSummary: {
            overall: 4.9,
            totalReviews: 320,
            source: 'Google Reviews',
            stars: { five: 88, four: 9, three: 2, two: 1, one: 0 },
          },
          badgePoints: [
            'Verified Pilgrim Reviews',
            'Zero Hidden Charges',
            'Dedicated Tour Coordinator',
          ],
        },
        sacredFooter: {
          shloka:
            'गंगे च यमुने चैव गोदावरि सरस्वति । नर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥',
          heading: 'The Sacred Journey',
          description:
            'From the banks of Maa Ganga in Haridwar to the high Himalayan shrines, Raghuvanshi Travels serves every pilgrim with devotion and integrity.',
          dhams: [
            { name: 'Yamunotri Dham', tagline: 'Source of River Yamuna', link: 'yamunotri.html' },
            { name: 'Gangotri Dham', tagline: 'Origin of Holy Ganga', link: 'gangotri.html' },
            { name: 'Kedarnath Dham', tagline: 'Abode of Lord Shiva', link: 'kedernath.html' },
            { name: 'Badrinath Dham', tagline: 'Abode of Lord Vishnu', link: 'badrinath.html' },
          ],
          services: [
            { label: 'Char Dham Yatra by Road', link: 'chardham.html' },
            { label: 'Char Dham Helicopter Tour', link: 'chardham_heli.html' },
            { label: 'Do Dham Yatra Packages', link: 'keder_badri.html' },
            { label: 'Uttarakhand Sightseeing', link: 'mussorie.html' },
          ],
          usefulLinks: [
            { label: 'About Raghuvanshi Travels', link: 'about_us.html' },
            { label: 'Pilgrim Reviews', link: 'review.html' },
            { label: 'Privacy Policy', link: 'privacy_policy.html' },
            { label: 'Contact Us', link: 'contact_us.html' },
          ],
        },
        enquiryForm: {
          packageOptions: [
            'Complete Char Dham Yatra (12D/11N)',
            'Premium Char Dham Yatra (10D/9N)',
            'Char Dham Helicopter Yatra (5D/4N)',
            'Kedarnath Yatra (5D/4N)',
            'Do Dham - Kedarnath & Badrinath (6D/5N)',
            'Badrinath Yatra (4D/3N)',
            'Gangotri Yatra (4D/3N)',
            'Yamunotri Yatra (3D/2N)',
          ],
          travellerOptions: [
            '1 - 2 Travellers',
            '3 - 5 Travellers',
            '6 - 10 Travellers',
            '10+ Group Tour',
          ],
          pickupLocations: [
            'Haridwar Railway Station',
            'Dehradun (Jolly Grant Airport)',
            'Rishikesh',
            'New Delhi (Airport / Railway Station)',
          ],
        },
      },
    },
    { upsert: true, new: true }
  );

  // 5. Navigation Items
  if ((await NavigationItem.countDocuments()) === 0) {
    await NavigationItem.insertMany([
      { label: 'Home', url: 'index.html', children: [], show: true, order: 0 },
      {
        label: 'Char Dham Package',
        url: 'chardham.html',
        order: 1,
        show: true,
        children: [
          { label: 'Complete Char Dham (12D/11N)', url: 'complete_chardham.html', description: 'Haridwar to Haridwar' },
          { label: 'Premium Char Dham (10D/9N)', url: 'chardham_10days.html', description: 'Comfort & Deluxe Stays' },
          { label: 'Kedarnath & Badrinath (Do Dham)', url: 'keder_badri.html', description: 'Most Popular 2-Dham' },
          { label: 'Gangotri & Yamunotri', url: 'gangotri_yamnotri.html', description: 'Serene 2-Dham Circuit' },
          { label: 'Kedarnath Yatra', url: 'kedernath.html', description: '5 Days / 4 Nights' },
          { label: 'Badrinath Yatra', url: 'badrinath.html', description: '4 Days / 3 Nights' },
        ],
      },
      {
        label: 'Helicopter Packages',
        url: 'chardham_heli.html',
        order: 2,
        show: true,
        children: [
          { label: 'Char Dham by Helicopter (5D/4N)', url: 'chardham_heli.html', description: 'Ex-Dehradun VIP Darshan' },
          { label: 'Do Dham by Helicopter', url: 'dodham_heli.html', description: 'Kedarnath & Badrinath' },
        ],
      },
      {
        label: 'Uttarakhand',
        url: 'mussorie.html',
        order: 3,
        show: true,
        children: [
          { label: 'Adi Kailash & Om Parvat', url: 'aadi_kelash.html', description: 'Sacred Kumaon Yatra' },
          { label: 'Chopta Tungnath', url: 'tungnath.html', description: 'Mini Switzerland of India' },
          { label: 'Mussoorie & Rishikesh', url: 'mussorie.html', description: 'Hill Station Retreat' },
          { label: 'Nainital & Corbett', url: 'nanital_corbet.html', description: 'Lakes & Wildlife' },
        ],
      },
      {
        label: 'Divine UP',
        url: 'ayodhya.html',
        order: 4,
        show: true,
        children: [
          { label: 'Ayodhya Ram Mandir Tour', url: 'ayodhya.html', description: 'Divine Darshan' },
          { label: 'Kashi Vishwanath (Varanasi)', url: 'varanshi.html', description: 'Ganga Aarti & Temples' },
        ],
      },
      {
        label: 'International Tour',
        url: 'nepal.html',
        order: 5,
        show: true,
        children: [
          { label: 'Nepal & Pashupatinath', url: 'nepal.html', description: 'Kathmandu & Pokhara' },
          { label: 'Dubai Family Tour', url: 'dubai.html', description: 'Luxury & Desert Safari' },
        ],
      },
      { label: 'About Us', url: 'about_us.html', children: [], show: true, order: 6 },
      { label: 'Contact Us', url: 'contact_us.html', children: [], show: true, order: 7 },
    ]);
    console.log('[Seed] Inserted Navigation items.');
  }

  // 6. Packages (all 8 packages)
  if ((await Package.countDocuments()) === 0) {
    await Package.insertMany([
      {
        title: 'Kedarnath Yatra Package',
        slug: 'kedarnath-yatra-5d-4n',
        category: 'Kedarnath & Badrinath',
        shortDescription:
          'Sacred pilgrimage to Shri Kedarnath Jyotirlinga via Guptkashi and Sonprayag with comfortable stays and trek assistance.',
        image: 'images/kedarnath-pkg.jpg',
        badge: 'Popular',
        duration: { days: 5, nights: 4 },
        year: 2026,
        location: 'Haridwar - Guptkashi - Kedarnath',
        codeBadge: 'KD 4N | 5D',
        pageLink: 'kedernath.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 0,
        isActive: true,
      },
      {
        title: 'Badrinath Yatra Package',
        slug: 'badrinath-yatra-4d-3n',
        category: 'Kedarnath & Badrinath',
        shortDescription:
          'Seek blessings of Lord Badri Vishal with visits to Mana Village, Joshimath, and Devprayag Sangam.',
        image: 'images/badrinath-pkg.jpg',
        badge: 'Popular',
        duration: { days: 4, nights: 3 },
        year: 2026,
        location: 'Haridwar - Joshimath - Badrinath',
        codeBadge: 'BD 3N | 4D',
        pageLink: 'badrinath.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 1,
        isActive: true,
      },
      {
        title: 'Gangotri Dham Yatra',
        slug: 'gangotri-yatra-4d-3n',
        category: 'Gangotri & Yamunotri',
        shortDescription:
          'Peaceful journey to the origin of Maa Ganga through Uttarkashi, Harsil Valley, and Gangnani hot springs.',
        image: 'images/gangotri-pkg.jpg',
        badge: 'Special',
        duration: { days: 4, nights: 3 },
        year: 2026,
        location: 'Haridwar - Uttarkashi - Gangotri',
        codeBadge: 'GN 3N | 4D',
        pageLink: 'gangotri.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 2,
        isActive: true,
      },
      {
        title: 'Yamunotri Dham Yatra',
        slug: 'yamunotri-yatra-3d-2n',
        category: 'Gangotri & Yamunotri',
        shortDescription:
          'Begin your sacred Char Dham circuit at Maa Yamuna’s shrine in Barkot and Janki Chatti.',
        image: 'images/yamunotri-pkg.jpg',
        badge: 'Special',
        duration: { days: 3, nights: 2 },
        year: 2026,
        location: 'Haridwar - Barkot - Yamunotri',
        codeBadge: 'YM 2N | 3D',
        pageLink: 'yamunotri.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 3,
        isActive: true,
      },
      {
        title: 'Complete Char Dham Yatra',
        slug: 'complete-char-dham-12d-11n',
        category: 'Complete Char Dham',
        shortDescription:
          'Full 12-day pilgrimage covering Yamunotri, Gangotri, Kedarnath, and Badrinath at a relaxed, senior-friendly pace.',
        image: 'images/complete-chardham.jpg',
        badge: 'Complete Yatra',
        duration: { days: 12, nights: 11 },
        year: 2026,
        location: 'Haridwar / Delhi Round Trip',
        codeBadge: 'CD 11N | 12D',
        pageLink: 'complete_chardham.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 4,
        isActive: true,
      },
      {
        title: 'Premium Char Dham Yatra',
        slug: 'premium-char-dham-10d-9n',
        category: 'Complete Char Dham',
        shortDescription:
          'Deluxe handpicked resorts, private Innova Crysta / Tempo Traveller, and dedicated Yatra coordinator.',
        image: 'images/premium-chardham.jpg',
        badge: 'Premium',
        duration: { days: 10, nights: 9 },
        year: 2026,
        location: 'Haridwar - All 4 Dhams',
        codeBadge: 'CD 9N | 10D',
        pageLink: 'chardham_10days.html',
        featuredOnHome: true,
        showInGrid: true,
        order: 5,
        isActive: true,
      },
      {
        title: 'Do Dham Yatra (Kedarnath & Badrinath)',
        slug: 'do-dham-kedarnath-badrinath-6d-5n',
        category: 'Kedarnath & Badrinath',
        shortDescription:
          'Combine the two most revered shrines of Shiva and Vishnu in one seamless 6-day Himalayan itinerary.',
        image: 'images/dodham-pkg.jpg',
        badge: 'Popular',
        duration: { days: 6, nights: 5 },
        year: 2026,
        location: 'Haridwar - Kedarnath - Badrinath',
        codeBadge: 'DD 5N | 6D',
        pageLink: 'keder_badri.html',
        featuredOnHome: false,
        showInGrid: true,
        order: 6,
        isActive: true,
      },
      {
        title: 'Char Dham Helicopter Yatra',
        slug: 'char-dham-helicopter-5d-4n',
        category: 'Helicopter',
        shortDescription:
          'Luxury 5-day helicopter pilgrimage from Dehradun Sahastradhara Helipad with VIP darshan and luxury stays.',
        image: 'images/heli-chardham.jpg',
        badge: 'Premium',
        duration: { days: 5, nights: 4 },
        year: 2026,
        location: 'Dehradun - All 4 Dhams',
        codeBadge: 'HL 4N | 5D',
        pageLink: 'chardham_heli.html',
        featuredOnHome: false,
        showInGrid: true,
        order: 7,
        isActive: true,
      },
    ]);
    console.log('[Seed] Inserted 8 Packages.');
  }

  // 7. Story Items (Gallery)
  if ((await StoryItem.countDocuments()) === 0) {
    await StoryItem.insertMany([
      {
        mediaType: 'image',
        mediaUrl: 'images/story-kedarnath.jpg',
        caption: 'Morning Aarti & Snow-Capped Peaks at Shri Kedarnath',
        category: 'Kedarnath',
        order: 0,
        isActive: true,
      },
      {
        mediaType: 'image',
        mediaUrl: 'images/story-badrinath.jpg',
        caption: 'Vibrant Temple Facade of Shri Badrinath Dham',
        category: 'Badrinath',
        order: 1,
        isActive: true,
      },
      {
        mediaType: 'image',
        mediaUrl: 'images/story-gangotri.jpg',
        caption: 'Sacred Bhagirathi River Flowing Beside Gangotri Temple',
        category: 'Gangotri',
        order: 2,
        isActive: true,
      },
      {
        mediaType: 'image',
        mediaUrl: 'images/story-yamunotri.jpg',
        caption: 'Pilgrims Trekking Through Scenic Yamunotri Valley',
        category: 'Yamunotri',
        order: 3,
        isActive: true,
      },
      {
        mediaType: 'image',
        mediaUrl: 'images/story-group.jpg',
        caption: '2025 Family Group Returning with Divine Memories',
        category: 'Char Dham',
        order: 4,
        isActive: true,
      },
    ]);
    console.log('[Seed] Inserted Story gallery items.');
  }

  // 8. Partners (Associated With)
  if ((await Partner.countDocuments()) === 0) {
    await Partner.insertMany([
      { name: 'Uttarakhand Tourism', subtitle: 'Registered Partner', logo: 'images/partner-utdb.png', link: '', order: 0, isActive: true },
      { name: 'GMVN', subtitle: 'Hospitality Network', logo: 'images/partner-gmvn.png', link: '', order: 1, isActive: true },
      { name: 'IRCTC Authorized', subtitle: 'Travel Associate', logo: 'images/partner-irctc.png', link: '', order: 2, isActive: true },
      { name: 'Himalayan Heli', subtitle: 'Aviation Partner', logo: 'images/partner-heli.png', link: '', order: 3, isActive: true },
    ]);
    console.log('[Seed] Inserted Associated With partners.');
  }

  // 9. Certifications
  if ((await Certification.countDocuments()) === 0) {
    await Certification.insertMany([
      { title: 'Uttarakhand Tourism Registered', subtitle: 'Govt. Approved Tour Operator', image: 'certifications/utdb-cert.jpg', order: 0, isActive: true },
      { title: 'MSME Udyam Registered', subtitle: 'Ministry of MSME, Govt. of India', image: 'certifications/msme-cert.jpg', order: 1, isActive: true },
      { title: 'GST Compliant Enterprise', subtitle: 'Verified Billing & Taxation', image: 'certifications/gst-cert.jpg', order: 2, isActive: true },
      { title: 'ISO Quality Standards', subtitle: 'Pilgrim Safety & Service', image: 'certifications/iso-cert.jpg', order: 3, isActive: true },
    ]);
    console.log('[Seed] Inserted Certifications.');
  }

  // 10. All 14 FAQs
  if ((await Faq.countDocuments()) === 0) {
    await Faq.insertMany([
      {
        question: 'When do the Char Dham temples open and close in 2026?',
        answerParagraphs: [
          'The Char Dham shrines traditionally open every year around Akshaya Tritiya in late April or early May. Yamunotri and Gangotri open on Akshaya Tritiya, followed shortly by Kedarnath and Badrinath based on auspicious Muhurat dates announced on Maha Shivaratri and Basant Panchami.',
          'The temples remain open for approximately six months and close around Bhai Dooj / Diwali in late October or November before heavy winter snowfall.',
        ],
        category: 'General',
        order: 0,
        isActive: true,
      },
      {
        question: 'What is the ideal duration for a Complete Char Dham Yatra by road?',
        answerParagraphs: [
          'From Haridwar or Rishikesh, a comfortable Complete Char Dham Yatra takes 10 to 12 days (9N/10D or 11N/12D). If you are starting from New Delhi, add 1 to 2 extra days for highway transit.',
          'We recommend the 11 Nights / 12 Days itinerary for families and senior citizens so there is ample rest between mountain drives and temple darshans.',
        ],
        category: 'General',
        order: 1,
        isActive: true,
      },
      {
        question: 'Which months offer the best weather for Char Dham Yatra?',
        answerParagraphs: [
          'May to June and September to mid-October are considered the best windows for Char Dham Yatra. May and June offer pleasant daytime temperatures and clear mountain views, though peak pilgrim rush occurs during school holidays.',
          'Post-monsoon September and October bring crisp air, lush green valleys, and thinner crowds, though nights get chilly so warm woollens are essential.',
        ],
        category: 'General',
        order: 2,
        isActive: true,
      },
      {
        question: 'Is biometric / online Char Dham Yatra registration mandatory?',
        answerParagraphs: [
          'Yes, Uttarakhand Tourism mandates Yatra registration for every pilgrim visiting Yamunotri, Gangotri, Kedarnath, and Badrinath, whether travelling by road or helicopter.',
          'When you book with Raghuvanshi Travels, our Haridwar team assists you completely with online registration, slot selection, and QR pass generation.',
        ],
        category: 'Registration',
        order: 3,
        isActive: true,
      },
      {
        question: 'What documents are required for Yatra registration and travel?',
        answerParagraphs: [
          'Every adult and child pilgrim must carry an original government-issued photo ID such as Aadhaar Card, Voter ID, Passport, or Driving Licence along with digital copies.',
          'Senior citizens or travellers with pre-existing heart/respiratory conditions are advised to carry a basic medical fitness certificate from their physician.',
        ],
        category: 'Registration',
        order: 4,
        isActive: true,
      },
      {
        question: 'Can we register offline upon reaching Haridwar or Rishikesh?',
        answerParagraphs: [
          'Limited offline registration counters operate in Haridwar and Rishikesh during the Yatra season, but daily slot quotas fill up quickly during peak months.',
          'We strongly recommend completing online registration at least 2 to 4 weeks prior to your departure date to avoid delays at check-posts.',
        ],
        category: 'Registration',
        order: 5,
        isActive: true,
      },
      {
        question: 'Which vehicles are provided for the mountain routes?',
        answerParagraphs: [
          'Depending on your group size, we provide well-maintained Sedan (Dzire/Etios) for 2–3 guests, Ertiga/Innova/Innova Crysta for 4–7 guests, and Pushback Tempo Travellers (12 to 26 seater) for larger groups.',
          'All vehicles have valid All-India / Uttarakhand hill permits and are driven by experienced mountain drivers familiar with Char Dham terrain.',
        ],
        category: 'Travel',
        order: 6,
        isActive: true,
      },
      {
        question: 'How tough is the Kedarnath and Yamunotri trek?',
        answerParagraphs: [
          'Kedarnath involves an approximately 16–18 km uphill trek from Gaurikund, while Yamunotri is a 5–6 km trek from Janki Chatti. Both routes have paved pathways, resting sheds, and medical booths.',
          'For pilgrims who prefer not to walk, ponies, palkis (palanquins), and pithus are readily available at government-regulated rates, or you can opt for helicopter shuttle tickets.',
        ],
        category: 'Travel',
        order: 7,
        isActive: true,
      },
      {
        question: 'Are AC vehicles allowed in the hills?',
        answerParagraphs: [
          'Air conditioning works normally on the plains between Delhi, Haridwar, and Rishikesh. However, on steep Himalayan climbs, drivers switch off the AC to prevent engine overheating and maintain vehicle torque.',
          'The mountain air is naturally cool and refreshing, and windows can be opened whenever desired.',
        ],
        category: 'Travel',
        order: 8,
        isActive: true,
      },
      {
        question: 'How does the Char Dham Helicopter Yatra work?',
        answerParagraphs: [
          'Our 5D/4N Char Dham Helicopter Yatra departs from Sahastradhara Helipad in Dehradun and covers all four Dhams with VIP darshan assistance and luxury hotel stays.',
          'For pilgrims travelling by road who only want a helicopter shuttle for Kedarnath (from Phata, Sirsi, or Guptkashi), tickets are booked strictly via the official IRCTC HeliYatra portal.',
        ],
        category: 'Helicopter',
        order: 9,
        isActive: true,
      },
      {
        question: 'What is the baggage allowance on helicopter tours?',
        answerParagraphs: [
          'Due to strict mountain aviation weight limits, each passenger is allowed only 5 kg of luggage in a soft duffel bag (hard-shell suitcases are not permitted on board).',
          'Excess luggage can be safely stored at our Dehradun hotel or Haridwar office until you return from the Yatra.',
        ],
        category: 'Helicopter',
        order: 10,
        isActive: true,
      },
      {
        question: 'What happens if helicopter flights are delayed due to bad weather?',
        answerParagraphs: [
          'Himalayan weather is unpredictable, and aviation safety always comes first. In case of fog or rain delays, flights are rescheduled to the next clear weather window.',
          'Our ground operations team coordinates hotel extensions, meals, and alternative arrangements seamlessly so you are never left stranded.',
        ],
        category: 'Helicopter',
        order: 11,
        isActive: true,
      },
      {
        question: 'What type of hotels and food are included in the packages?',
        answerParagraphs: [
          'We offer Standard, Deluxe, and Luxury hotel categories in Barkot, Uttarkashi, Guptkashi/Sitapur, and Badrinath—all selected for cleanliness, hot water availability, and proximity to the route.',
          'Packages typically include daily breakfast and dinner served fresh in pure vegetarian (Satvik) style, with Jain food options available on prior request.',
        ],
        category: 'Stay & Food',
        order: 12,
        isActive: true,
      },
      {
        question: 'Are senior citizens and kids comfortable on this Yatra?',
        answerParagraphs: [
          'Yes! Thousands of senior citizens complete the Char Dham Yatra comfortably with our paced itineraries, ground-floor room requests where possible, and attentive drivers.',
          'We advise carrying personal prescriptions, thermal wear, raincoats, and walking sticks, and opting for pony/palki or helicopter support at Yamunotri and Kedarnath.',
        ],
        category: 'Stay & Food',
        order: 13,
        isActive: true,
      },
    ]);
    console.log('[Seed] Inserted 14 FAQs.');
  }

  // 11. Testimonials (4 reviews)
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
        name: 'Rajesh Sharma',
        city: 'Ahmedabad, Gujarat',
        avatar: 'images/avatar-1.jpg',
        rating: 5,
        source: 'Google Reviews',
        timeAgo: '2 months ago',
        packageTaken: 'Complete Char Dham 12D/11N',
        reviewTitle: 'Seamless Yatra for our entire joint family',
        reviewBody:
          'We travelled with 11 family members including my 72-year-old parents. Raghuvanshi Travels arranged a spotless Tempo Traveller, polite driver, and clean hotels with delicious Satvik food at every stop.',
        verified: true,
        destinationTag: 'Char Dham',
        order: 0,
        isActive: true,
      },
      {
        name: 'Meenakshi Iyer',
        city: 'Bengaluru, Karnataka',
        avatar: 'images/avatar-2.jpg',
        rating: 5,
        source: 'Google Reviews',
        timeAgo: '3 months ago',
        packageTaken: 'Do Dham Kedarnath & Badrinath',
        reviewTitle: 'Zero stress and 24/7 Haridwar support',
        reviewBody:
          'From biometric registration to Kedarnath pony coordination, their team guided us on WhatsApp and phone throughout. Truly felt like travelling with family.',
        verified: true,
        destinationTag: 'Kedarnath',
        order: 1,
        isActive: true,
      },
      {
        name: 'Suresh Kulkarni',
        city: 'Pune, Maharashtra',
        avatar: 'images/avatar-3.jpg',
        rating: 5,
        source: 'Google Reviews',
        timeAgo: '5 months ago',
        packageTaken: 'Char Dham Helicopter Yatra',
        reviewTitle: 'VIP darshan & punctual helicopter transfers',
        reviewBody:
          'Every transfer in Dehradun and all four Dhams was handled with military precision. Best choice if you want a peaceful, time-saving darshan for elders.',
        verified: true,
        destinationTag: 'Helicopter',
        order: 2,
        isActive: true,
      },
      {
        name: 'Anita & Vikram Malhotra',
        city: 'New Delhi',
        avatar: 'images/avatar-4.jpg',
        rating: 5,
        source: 'Google Reviews',
        timeAgo: '6 months ago',
        packageTaken: 'Premium Char Dham 10D/9N',
        reviewTitle: 'Transparent pricing with no hidden surprises',
        reviewBody:
          'What was promised in the itinerary was delivered 100%. Harsil and Badrinath hotels had amazing views and warm hospitality. Highly recommended!',
        verified: true,
        destinationTag: 'Badrinath',
        order: 3,
        isActive: true,
      },
    ]);
    console.log('[Seed] Inserted 4 Testimonials.');
  }

  console.log('[Seed] Database seeding complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Seed] Fatal error:', err.message);
  process.exit(1);
});
