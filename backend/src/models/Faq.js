import mongoose from 'mongoose';

export const FAQ_CATEGORIES = [
  'General',
  'Travel',
  'Helicopter',
  'Stay & Food',
  'Registration',
];

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answerParagraphs: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one answer paragraph is required.',
      },
    },
    category: {
      type: String,
      enum: FAQ_CATEGORIES,
      default: 'General',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

faqSchema.index({ order: 1 });

export default mongoose.model('Faq', faqSchema);
