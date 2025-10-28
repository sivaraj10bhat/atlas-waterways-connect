import db from "../database/connection.js";
import { randomUUID } from "crypto";

export function recordPayment(payment) {
  const id = randomUUID();

  const stmt = db.prepare(`
    INSERT INTO payments (
      id, booking_reference, customer_name, route_id, 
      amount, method, card_last4, upi_id, status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const cardLast4 = payment.method === "card" ? payment.card?.number?.slice(-4) : null;
  const upiId = payment.method === "upi" ? payment.upi?.id : null;

  stmt.run(
    id,
    payment.bookingReference,
    payment.customerName,
    payment.routeId,
    payment.amount,
    payment.method,
    cardLast4,
    upiId,
    "success",
  );

  return getPayment(id);
}

export function getPayment(id) {
  return db.prepare(`
    SELECT 
      id, booking_reference as bookingReference, customer_name as customerName,
      route_id as routeId, amount, method, card_last4 as cardLast4,
      upi_id as upiId, status, created_at as createdAt
    FROM payments
    WHERE id = ?
  `).get(id);
}

export function listPayments() {
  return db.prepare(`
    SELECT 
      id, booking_reference as bookingReference, customer_name as customerName,
      route_id as routeId, amount, method, card_last4 as cardLast4,
      upi_id as upiId, status, created_at as createdAt
    FROM payments
    ORDER BY created_at DESC
  `).all();
}

export function getPaymentsByRoute(routeId) {
  return db.prepare(`
    SELECT 
      id, booking_reference as bookingReference, customer_name as customerName,
      route_id as routeId, amount, method, card_last4 as cardLast4,
      upi_id as upiId, status, created_at as createdAt
    FROM payments
    WHERE route_id = ?
    ORDER BY created_at DESC
  `).all(routeId);
}

export function getPaymentByBookingReference(bookingReference) {
  return db.prepare(`
    SELECT 
      id, booking_reference as bookingReference, customer_name as customerName,
      route_id as routeId, amount, method, card_last4 as cardLast4,
      upi_id as upiId, status, created_at as createdAt
    FROM payments
    WHERE booking_reference = ?
  `).get(bookingReference);
}

export function updatePaymentStatus(id, status) {
  const existing = db.prepare("SELECT * FROM payments WHERE id = ?").get(id);
  if (!existing) return null;

  db.prepare("UPDATE payments SET status = ? WHERE id = ?").run(status, id);
  return getPayment(id);
}
