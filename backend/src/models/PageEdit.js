import mongoose from 'mongoose';

/*
 * One change made in the Visual Site Editor. The website keeps its built-in
 * content; each edit says "on this page, replace this original with that value".
 *   page: "/about_us.html", or "*" for every page (header, footer...)
 *   key:  identifies the original text/image/link inside the page
 */
const pageEditSchema = new mongoose.Schema(
  {
    page: { type: String, required: true },
    key: { type: String, required: true },
    kind: { type: String, enum: ['text', 'image', 'video', 'link'], required: true },
    original: { type: String, default: '' },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

pageEditSchema.index({ page: 1, key: 1 }, { unique: true });

export default mongoose.model('PageEdit', pageEditSchema);
