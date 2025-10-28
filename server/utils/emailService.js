import nodemailer from 'nodemailer';
import validator from 'email-validator';
import dns from 'dns/promises';

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
const EMAIL_FROM = process.env.EMAIL_FROM || EMAIL_USER;

function validateEmailFormat(email) {
  return validator.validate(email);
}

async function verifyEmailExists(email) {
  try {
    const domain = email.split('@')[1];
    if (!domain) return false;
    const mx = await dns.resolveMx(domain);
    return Array.isArray(mx) && mx.length > 0;
  } catch (err) {
    return false;
  }
}

function createTransport() {
  if (!EMAIL_USER || !EMAIL_APP_PASSWORD) {
    throw new Error('Email credentials not configured in environment');
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_APP_PASSWORD,
    },
  });
}

async function sendMail({ to, subject, text, html, attachments }) {
  const transporter = createTransport();
  const msg = {
    from: EMAIL_FROM,
    to,
    subject,
    text,
    html,
    attachments,
  };
  return transporter.sendMail(msg);
}

async function sendVerificationOTP(email, otp) {
  const subject = 'Your verification code';
  const html = `<p>Your OTP code is <strong>${otp}</strong>. It expires in 10 minutes.</p>`;
  return sendMail({ to: email, subject, html });
}

async function sendBookingConfirmation(email, bookingDetails, attachments) {
  const subject = `Booking confirmation - ${bookingDetails.bookingReference}`;
  const html = `<p>Your booking for ${bookingDetails.routeName} on ${bookingDetails.travelDate} is confirmed.</p>`;
  return sendMail({ to: email, subject, html, attachments });
}

export { validateEmailFormat, verifyEmailExists, sendVerificationOTP, sendBookingConfirmation, sendMail };
