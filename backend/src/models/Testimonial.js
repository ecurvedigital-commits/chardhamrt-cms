import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, default: '' },
    avatar: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    source: { type: String, default: 'Google Reviews' },
    timeAgo: { type: String, default: '' },
    packageTaken: { type: String, default: '' },
    reviewTitle: { type: String, default: '' },
    reviewBody: { type: String, required: true },
    verified: { type: Boolean, default: true },
    destinationTag: { type: String, default: 'Char Dham' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

testimonialSchema.index({ order: 1 });

export default mongoose.model('Testimonial', testimonialSchema);
