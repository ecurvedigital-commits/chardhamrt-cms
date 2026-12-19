import mongoose from 'mongoose';

const navChildSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const navigationItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    children: { type: [navChildSchema], default: [] },
    show: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

navigationItemSchema.index({ order: 1 });

export default mongoose.model('NavigationItem', navigationItemSchema);
