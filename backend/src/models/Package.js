import mongoose from 'mongoose';

export const PACKAGE_CATEGORIES = [
  'Kedarnath & Badrinath',
  'Gangotri & Yamunotri',
  'Complete Char Dham',
  'Helicopter',
  'Uttarakhand',
  'UP',
  'International',
];

export const PACKAGE_BADGES = ['Popular', 'Special', 'Premium', 'Complete Yatra', ''];

const packageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: {
      type: String,
      enum: PACKAGE_CATEGORIES,
      default: 'Complete Char Dham',
    },
    shortDescription: { type: String, default: '' },
    image: { type: String, default: '' },
    badge: { type: String, default: '' },
    duration: {
      days: { type: Number, required: true, min: 1 },
      nights: { type: Number, required: true, min: 0 },
    },
    year: { type: Number, default: 2026 },
    location: { type: String, default: 'Haridwar' },
    codeBadge: { type: String, default: '' },
    pageLink: { type: String, default: '' },
    featuredOnHome: { type: Boolean, default: true },
    showInGrid: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

packageSchema.index({ order: 1 });
packageSchema.index({ category: 1 });

export default mongoose.model('Package', packageSchema);
