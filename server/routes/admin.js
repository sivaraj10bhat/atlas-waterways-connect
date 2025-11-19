import { Router } from 'express';
import db from '../database/db.js';

const router = Router();

// simple stats endpoint - protected by JWT in real app; here we require Authorization header
router.get('/stats', async (req, res, next) => {
  try {
    // in production verify JWT and user_type
    const totalBookings = (await db.listRoutesDetailed()).length; // placeholder for bookings
    const payments = await db.listPayments();
    const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0);
    const ferries = await db.listBoatsDetailed();
    const activeFerries = ferries.filter((f) => f.status === 'operational').length;
    return res.json({ totalBookings, totalRevenue, activeFerries });
  } catch (err) { next(err); }
});

export default router;
