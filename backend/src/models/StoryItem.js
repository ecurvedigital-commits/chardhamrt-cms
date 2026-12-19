import mongoose from 'mongoose';

const storyItemSchema = new mongoose.Schema(
  {
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    mediaUrl: { type: String, required: true },
    posterUrl: { type: String, default: '' },
    caption: { type: String, default: '' },
    category: { type: String, default: 'Char Dham' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

storyItemSchema.index({ order: 1 });

export default mongoose.model('StoryItem', storyItemSchema);
