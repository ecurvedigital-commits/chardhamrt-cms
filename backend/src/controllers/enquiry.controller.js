import { z } from 'zod';
import Enquiry, { ENQUIRY_STATUSES } from '../models/Enquiry.js';
import { sendEnquiryNotification } from '../services/email.service.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';

export const createEnquirySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name is required').max(100),
    mobile: z
      .string()
      .trim()
      .min(8, 'Valid mobile number is required')
      .max(20),
    package: z.string().trim().max(150).optional().default(''),
    travelDate: z.string().trim().max(60).optional().default(''),
    travellers: z.string().trim().max(60).optional().default(''),
    pickup: z.string().trim().max(120).optional().default(''),
    requirements: z.string().trim().max(1000).optional().default(''),
    website: z.string().optional().default(''), // honeypot field
  }),
});

export const updateEnquirySchema = z.object({
  body: z.object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const submitPublicEnquiry = asyncHandler(async (req, res) => {
  const { website, ...fields } = req.validated.body;

  // Honeypot trap: silently succeed for bots without storing
  if (website && website.trim().length > 0) {
    return ok(res, { accepted: true }, 'Enquiry received. Thank you!', 201);
  }

  const enquiry = await Enquiry.create({
    ...fields,
    status: 'New',
  });

  // Fire-and-forget email notification
  sendEnquiryNotification(enquiry).catch(() => {});

  return ok(
    res,
    { id: enquiry._id },
    'Thank you! Your Yatra enquiry has been submitted. Our Haridwar team will contact you shortly.',
    201
  );
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { mobile: { $regex: q, $options: 'i' } },
      { package: { $regex: q, $options: 'i' } },
      { pickup: { $regex: q, $options: 'i' } },
    ];
  }

  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
  return ok(res, enquiries);
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const updated = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { $set: req.validated.body },
    { new: true, runValidators: true }
  );
  if (!updated) {
    throw new AppError('Enquiry not found.', 404);
  }
  return ok(res, updated, 'Enquiry updated');
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const deleted = await Enquiry.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Enquiry not found.', 404);
  }
  return ok(res, { id: deleted._id }, 'Enquiry deleted');
});

function escapeCsv(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const exportEnquiriesCsv = asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
  const headers = [
    'Date',
    'Name',
    'Mobile',
    'Package',
    'Travel Date',
    'Travellers',
    'Pickup',
    'Status',
    'Requirements',
    'Notes',
  ];

  const rows = enquiries.map((e) => [
    new Date(e.createdAt).toISOString(),
    e.name,
    e.mobile,
    e.package,
    e.travelDate,
    e.travellers,
    e.pickup,
    e.status,
    e.requirements,
    e.notes,
  ]);

  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="chardhamrt-enquiries.csv"');
  return res.status(200).send(csv);
});
