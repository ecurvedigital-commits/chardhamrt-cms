import mongoose from 'mongoose';

const brochureSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Char Dham & Do Dham',
      maxlength: 100,
    },
    duration: { type: String, trim: true, default: '', maxlength: 80 },
    routePath: { type: String, trim: true, default: '', maxlength: 160 },
    pdfUrl: { type: String, trim: true, default: '' },
    originalName: { type: String, trim: true, default: '' },
    fileSize: { type: Number, default: 0 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

brochureSchema.index({ isActive: 1, category: 1, sortOrder: 1, createdAt: 1 });

export default mongoose.model('Brochure', brochureSchema);
