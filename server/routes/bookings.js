import { Router } from 'express';
import db from '../database/db.js';
import { generateQRCodeBuffer } from '../utils/qrGenerator.js';
import { generateTicketPDF } from '../utils/pdfGenerator.js';
import { sendBookingConfirmation } from '../utils/emailService.js';
import { randomUUID } from 'crypto';

const router = Router();

// POST /api/bookings/create
router.post('/create', async (req, res, next) => {
  try {
    const { userId, routeId, ferryId, travelDate, travelTime, passengerCount, passengers } = req.body;
    if (!userId || !routeId || !ferryId || !travelDate || !travelTime || !passengerCount) return res.status(400).json({ message: 'Missing fields' });
    const bookingReference = `BK-${Date.now().toString(36)}-${Math.floor(Math.random()*1000)}`;
    // Create booking transaction
    const booking = await db.createBookingTransaction({ userId, routeId, ferryId, travelDate, travelTime, passengerCount, totalAmount: req.body.totalAmount || 0, bookingReference });

    // create tickets
    const tickets = [];
    for (let i = 0; i < (passengers?.length || passengerCount); i++) {
      const p = (passengers && passengers[i]) || { passenger_name: `Passenger ${i+1}`, passenger_age: null };
      const ticketNumber = `T-${Date.now().toString(36)}-${i+1}`;
      const ticketId = randomUUID();
      const qrData = `${booking.booking_id || booking.bookingId}:${ticketNumber}`;
      const qrBuffer = await generateQRCodeBuffer(qrData);
      await db.createTicket({ ticket_id: ticketId, booking_id: booking.booking_id || booking.bookingId, passenger_name: p.passenger_name, passenger_age: p.passenger_age, seat_number: null, ticket_number: ticketNumber, qr_code_data: qrData });
      tickets.push({ ticketId, ticketNumber, passenger_name: p.passenger_name });
    }

    // generate PDF containing all tickets
    const qrBuffer = await generateQRCodeBuffer(booking.booking_id || booking.bookingId || bookingReference);
    const pdfBuffer = await generateTicketPDF({ booking: booking, tickets, qrBuffer });

    // send booking confirmation email
    const user = await db.getUserById(userId);
    await sendBookingConfirmation(user.email, { bookingReference: booking.booking_reference || booking.bookingReference || bookingReference, routeName: routeId, travelDate }, [{ filename: `${bookingReference}.pdf`, content: pdfBuffer }]);

    return res.status(201).json({ booking, tickets, message: 'Booking created and ticket emailed' });
  } catch (err) { next(err); }
});

export default router;
