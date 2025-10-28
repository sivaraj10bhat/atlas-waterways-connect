import PDFDocument from 'pdfkit';
import getStream from 'get-stream';

export async function generateTicketPDF({ booking, tickets, qrBuffer }) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  doc.fontSize(20).text('Ferry Ticket', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12).text(`Booking Reference: ${booking.booking_reference || booking.bookingReference}`);
  doc.text(`Passenger(s): ${tickets.map(t => t.passenger_name).join(', ')}`);
  doc.text(`Route: ${booking.routeId || booking.route_id}`);
  doc.text(`Ferry: ${booking.ferryId || booking.ferry_id}`);
  doc.text(`Date: ${booking.travel_date || booking.travelDate} ${booking.travel_time || booking.travelTime}`);
  doc.moveDown();

  // add QR code
  if (qrBuffer) {
    try {
      doc.image(qrBuffer, { fit: [150, 150], align: 'center' });
    } catch (err) {
      // ignore image errors
    }
  }

  doc.end();
  const buf = await getStream.buffer(doc);
  return buf;
}

export default { generateTicketPDF };
