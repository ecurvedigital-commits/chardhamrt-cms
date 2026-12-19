import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import HomeConfig from '../models/HomeConfig.js';
import Certification from '../models/Certification.js';
import Package from '../models/Package.js';
import StoryItem from '../models/StoryItem.js';
import Partner from '../models/Partner.js';
import Testimonial from '../models/Testimonial.js';

const PACKAGE_IMAGES = [
  'https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful%20Kedarnath.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Temple%20Side%20View.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20temple%20and%20ashram.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/The%20kedarnath%20temple%20and%20himalyas%20.jpg',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&auto=format&fit=crop',
];

const STORY_MEDIA = [
  { caption: 'Kedarnath Temple', category: 'Kedarnath', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath%20Temple.jpg' },
  { caption: 'Badrinath Temple', category: 'Badrinath', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Badrinath%20Temple%20-%20OCT%202014.jpg' },
  { caption: 'Gangotri Temple', category: 'Gangotri', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangotri%20temple.jpg' },
  { caption: 'Yamunotri Temple', category: 'Yamunotri', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamunotri%20Temple.jpg' },
  { caption: 'Kedarnath Snow Peaks', category: 'Kedarnath', mediaUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath%20Temple%20with%20Snow%20Covered%20Mountains%20in%20Background.jpg' },
];

const PARTNER_LOGOS = [
  { name: 'Uttarakhand Tourism', subtitle: 'Tourism Partner', logo: 'https://i.pinimg.com/736x/5b/ee/86/5bee8683469b0794f51c28c94131595a.jpg' },
  { name: 'IRCTC', subtitle: 'Railway Tourism', logo: 'https://cdn.brandfetch.io/idDiwyngXU/w/800/h/800/theme/dark/icon.jpeg?c=1bxid64Mup7aczewSAYMX&t=1764020728736' },
  { name: 'Ministry of Tourism', subtitle: 'Government of India', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Ministry_of_Tourism_India.svg/3840px-Ministry_of_Tourism_India.svg.png' },
  { name: 'Government of Uttarakhand', subtitle: 'State Government', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Seal_of_Uttarakhand.svg' },
];

const AVATAR_URLS = [
  'https://plus.unsplash.com/premium_photo-1682096592504-5bc960bea6d7?w=500&auto=format&fit=crop&q=60',
  'https://images.unsplash.com/photo-1758599543125-0a927f1d7a3b?w=500&auto=format&fit=crop&q=60',
  'https://images.unsplash.com/photo-1599475735868-a8924c458792?w=500&auto=format&fit=crop&q=60',
  'https://plus.unsplash.com/premium_photo-1681494630816-6711406f51f5?w=500&auto=format&fit=crop&q=60',
];

const REAL_CERTIFICATIONS = [
  { title: 'Uttarakhand Tourism Registered', subtitle: 'Reg. UTTR/HARIDWAR/08-2017/000852', image: '/uploads/uttarakhand-tourism-certificate.jpg', order: 0 },
  { title: 'Official Certificate 1', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate1.jpeg', order: 1 },
  { title: 'Official Certificate 2', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate2.jpeg', order: 2 },
  { title: 'Official Certificate 3', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate3.jpeg', order: 3 },
  { title: 'Official Certificate 4', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate4.jpeg', order: 4 },
  { title: 'Official Certificate 5', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate5.jpeg', order: 5 },
  { title: 'Official Certificate 6', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate6.jpeg', order: 6 },
  { title: 'Official Certificate 7', subtitle: 'Government of Uttarakhand', image: '/uploads/certificate7.jpeg', order: 7 },
];

const isReal = (url) =>
  Boolean(url && (url.startsWith('/uploads/') || url.startsWith('http://') || url.startsWith('https://')));

async function run() {
  await connectDB();

  // 1. Certifications — replace placeholder missing paths with all 8 real certificates
  await Certification.deleteMany({
    image: { $in: ['certifications/msme-cert.jpg', 'certifications/gst-cert.jpg', 'certifications/iso-cert.jpg'] },
  });
  for (const cert of REAL_CERTIFICATIONS) {
    const existing = await Certification.findOne({ image: cert.image });
    if (!existing) {
      await Certification.create({ ...cert, isActive: true });
    } else if (existing.order !== cert.order) {
      existing.order = cert.order;
      await existing.save();
    }
  }
  console.log('[Sync] Certifications:', await Certification.countDocuments());

  // 2. Hero Videos & Hero Slider
  const home = await HomeConfig.findOne({ singletonKey: 'default' });
  if (home) {
    if (home.hero) {
      home.hero.videos = [
        { title: 'Char Dham Divine Journey 1', videoUrl: '/uploads/banner_video1.mp4', posterUrl: '/uploads/slide1.png', order: 0, isActive: true },
        { title: 'Char Dham Divine Journey 2', videoUrl: '/uploads/banner_video2.mp4', posterUrl: '/uploads/slide2.png', order: 1, isActive: true },
      ];
    }
    if (home.heroSlider) {
      home.heroSlider.slides = [
        { image: '/uploads/slide1.png', title: 'Kedarnath Dham', number: '01', isActive: true },
        { image: '/uploads/slide2.png', title: 'Badrinath Dham', number: '02', isActive: true },
        { image: '/uploads/slide3.png', title: 'Gangotri Dham', number: '03', isActive: true },
        { image: '/uploads/slide4.png', title: 'Yamunotri Dham', number: '04', isActive: true },
        { image: '/uploads/slide5.png', title: 'Kedarnath Temple', number: '05', isActive: true },
        { image: '/uploads/slide6.png', title: 'Badrinath Temple', number: '06', isActive: true },
      ];
    }
    await home.save();
    console.log('[Sync] Hero Videos & Hero Slider updated.');
  }

  // 3. Packages
  const pkgs = await Package.find().sort({ order: 1 });
  let pkgFixed = 0;
  for (let i = 0; i < pkgs.length; i += 1) {
    if (!isReal(pkgs[i].image)) {
      pkgs[i].image = PACKAGE_IMAGES[i % PACKAGE_IMAGES.length];
      await pkgs[i].save();
      pkgFixed += 1;
    }
  }
  console.log(`[Sync] Packages fixed: ${pkgFixed}/${pkgs.length}`);

  // 4. Our Story
  const stories = await StoryItem.find().sort({ order: 1 });
  let storyFixed = 0;
  for (let i = 0; i < stories.length; i += 1) {
    if (!isReal(stories[i].mediaUrl)) {
      const sample = STORY_MEDIA[i % STORY_MEDIA.length];
      stories[i].mediaUrl = sample.mediaUrl;
      stories[i].category = stories[i].category || sample.category;
      await stories[i].save();
      storyFixed += 1;
    }
  }
  console.log(`[Sync] Story items fixed: ${storyFixed}/${stories.length}`);

  // 5. Associated With (Partners)
  const partners = await Partner.find().sort({ order: 1 });
  let partnerFixed = 0;
  for (let i = 0; i < partners.length; i += 1) {
    if (!isReal(partners[i].logo)) {
      const sample = PARTNER_LOGOS[i % PARTNER_LOGOS.length];
      partners[i].logo = sample.logo;
      await partners[i].save();
      partnerFixed += 1;
    }
  }
  console.log(`[Sync] Partners fixed: ${partnerFixed}/${partners.length}`);

  // 6. Testimonials (Avatars)
  const reviews = await Testimonial.find().sort({ order: 1 });
  let reviewFixed = 0;
  for (let i = 0; i < reviews.length; i += 1) {
    if (!isReal(reviews[i].avatar)) {
      reviews[i].avatar = AVATAR_URLS[i % AVATAR_URLS.length];
      await reviews[i].save();
      reviewFixed += 1;
    }
  }
  console.log(`[Sync] Testimonials fixed: ${reviewFixed}/${reviews.length}`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('[Sync] Failed:', err);
  process.exit(1);
});
