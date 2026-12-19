import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return transporter;
}

export async function sendEnquiryNotification(enquiry) {
  const mailer = getTransporter();
  const to = env.smtp.notifyEmail;
  if (!mailer || !to) return false;

  const subject = `New Yatra Enquiry: ${enquiry.package || 'General'} - ${enquiry.name}`;
  const text = [
    `Name: ${enquiry.name}`,
    `Mobile: ${enquiry.mobile}`,
    `Package: ${enquiry.package || 'N/A'}`,
    `Travel Date: ${enquiry.travelDate || 'N/A'}`,
    `Travellers: ${enquiry.travellers || 'N/A'}`,
    `Pickup Location: ${enquiry.pickup || 'N/A'}`,
    `Requirements: ${enquiry.requirements || 'N/A'}`,
    `Submitted At: ${new Date(enquiry.createdAt).toISOString()}`,
  ].join('\n');

  try {
    await mailer.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
    });
    return true;
  } catch (err) {
    console.warn('[Email] Enquiry notification failed:', err.message);
    return false;
  }
}
