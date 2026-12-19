import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Closed'];

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    package: { type: String, default: '' },
    travelDate: { type: String, default: '' },
    travellers: { type: String, default: '' },
    pickup: { type: String, default: '' },
    requirements: { type: String, default: '' },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'New',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

enquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
