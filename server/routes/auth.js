import { Router } from 'express';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import db from '../database/db.js';
import { validateEmailFormat, verifyEmailExists, sendVerificationOTP } from '../utils/emailService.js';

const router = Router();
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, phone, password } = req.body;
    if (!full_name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    if (!validateEmailFormat(email)) return res.status(400).json({ message: 'Invalid email format' });
    const exists = await verifyEmailExists(email);
    if (!exists) return res.status(400).json({ message: 'Email domain not deliverable' });

    // check existing
    const existing = db.getUserByEmail ? await db.getUserByEmail(email) : null;
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = randomUUID();
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpExpires = new Date(Date.now() + OTP_TTL_MS).toISOString();

    // create user with email_verified false and store otp
    if (db.createUser) {
      await db.createUser({ user_id: userId, full_name, email, phone, password_hash: passwordHash, user_type: 'customer', email_verified: 0, otp_code: otp, otp_expires: otpExpires });
    }

    // send OTP
    await sendVerificationOTP(email, otp);
    return res.status(201).json({ message: 'Registered. OTP sent to email', userId });
  } catch (err) { next(err); }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Missing fields' });
    const user = db.getUserByEmail ? await db.getUserByEmail(email) : null;
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.email_verified) return res.status(400).json({ message: 'Email already verified' });
    if (!user.otp_code || !user.otp_expires) return res.status(400).json({ message: 'No OTP set' });
    if (new Date() > new Date(user.otp_expires)) return res.status(400).json({ message: 'OTP expired' });
    if (otp !== user.otp_code) return res.status(400).json({ message: 'Invalid OTP' });

    await db.updateUser(user.user_id, { email_verified: 1, otp_code: null, otp_expires: null });
    return res.json({ message: 'Email verified' });
  } catch (err) { next(err); }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Missing email' });
    const user = db.getUserByEmail ? await db.getUserByEmail(email) : null;
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.email_verified) return res.status(400).json({ message: 'Already verified' });
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpExpires = new Date(Date.now() + OTP_TTL_MS).toISOString();
    await db.updateUser(user.user_id, { otp_code: otp, otp_expires: otpExpires });
    await sendVerificationOTP(email, otp);
    return res.json({ message: 'OTP resent' });
  } catch (err) { next(err); }
});

// POST /api/auth/login (user)
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
    const user = db.getUserByEmail ? await db.getUserByEmail(email) : null;
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.email_verified) return res.status(403).json({ message: 'Email not verified' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    // generate JWT token
    import('jsonwebtoken').then(({ default: jwt }) => {
      const token = jwt.sign({ sub: user.user_id, email: user.email, user_type: user.user_type }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
      return res.json({ token });
    }).catch(next);
  } catch (err) { next(err); }
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Missing fields' });
    const admin = db.getAdminByUsername ? await db.getAdminByUsername(username) : null;
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    import('jsonwebtoken').then(({ default: jwt }) => {
      const token = jwt.sign({ sub: admin.admin_id, username: admin.username, user_type: 'admin' }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
      return res.json({ token });
    }).catch(next);
  } catch (err) { next(err); }
});

export default router;
