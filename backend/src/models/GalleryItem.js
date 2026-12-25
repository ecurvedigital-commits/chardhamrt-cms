import mongoose from 'mongoose';

const galleryItemSchema = new mongoose.Schema(
  {
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    mediaUrl: { type: String, required: true, trim: true },
    posterUrl: { type: String, default: '', trim: true },
    caption: { type: String, default: '', trim: true },
    category: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryItemSchema.index({ order: 1 });

export default mongoose.model('GalleryItem', galleryItemSchema);
