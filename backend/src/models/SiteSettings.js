import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'default',
      unique: true,
    },
    brandName: { type: String, default: 'Raghuvanshi Travels' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
    phone: { type: String, default: '+917500311774' },
    whatsappNumber: { type: String, default: '917500311774' },
    whatsappDefaultMessage: {
      type: String,
      default: 'Namaste! I would like to enquire about Char Dham Yatra packages.',
    },
    email: { type: String, default: 'info@chardhamrt.com' },
    officeAddress: { type: String, default: 'Haridwar, Uttarakhand, India' },
    footerText: { type: String, default: '' },
    copyright: {
      type: String,
      default: '© 2026 Raghuvanshi Travels. All rights reserved.',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    seo: {
      title: {
        type: String,
        default: 'Char Dham Yatra 2026 | Raghuvanshi Travels Haridwar',
      },
      description: {
        type: String,
        default:
          'Trusted Char Dham, Do Dham, Kedarnath & Helicopter Yatra Packages from Haridwar & Delhi by Raghuvanshi Travels.',
      },
      ogImage: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
