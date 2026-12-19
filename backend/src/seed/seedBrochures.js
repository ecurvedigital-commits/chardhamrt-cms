import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Brochure from '../models/Brochure.js';
import { DEFAULT_BROCHURES } from './defaultBrochures.js';

async function run() {
  await connectDB();
  let inserted = 0;

  for (const item of DEFAULT_BROCHURES) {
    const exists = await Brochure.findOne({ routePath: item.routePath }).lean();
    if (!exists) {
      await Brochure.create({
        ...item,
        pdfUrl: '',
        originalName: '',
        fileSize: 0,
        isActive: true,
      });
      inserted += 1;
    }
  }

  const total = await Brochure.countDocuments();
  console.log(`[SeedBrochures] Inserted ${inserted} new brochures. Total in DB: ${total}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('[SeedBrochures] Failed:', err);
  process.exit(1);
});
