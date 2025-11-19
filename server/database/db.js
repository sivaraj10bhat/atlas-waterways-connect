import path from "path";
import { randomUUID } from "crypto";

const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), "database/ferry_system.db");
let db = null;
let dbAvailable = false;

async function ensureDb() {
  if (dbAvailable) return db;
  try {
    const mod = await import('better-sqlite3');
    const Database = mod.default || mod;
    db = new Database(DB_PATH);
    db.pragma('foreign_keys = ON');
    dbAvailable = true;
    return db;
  } catch (err) {
    dbAvailable = false;
    throw new Error('better-sqlite3 not installed or DB not available: ' + (err.message || err));
  }
}

// Helpers to map rows to shapes expected by existing API
const mapRouteRow = (r) => ({
  id: r.route_id,
  name: `${r.departure} → ${r.arrival}`,
  departure: r.departure_port ?? r.departure,
  arrival: r.arrival_port ?? r.arrival,
  distanceKm: r.distance_km ?? r.distanceKm,
  durationMinutes: r.duration_minutes ?? r.durationMinutes,
  basePrice: r.base_fare ?? r.basePrice,
  frequency: r.frequency ?? "",
  description: r.description ?? "",
  imageKey: r.image_key ?? "ferry-1",
  boatIds: [],
  schedule: [],
});

export const listRoutesDetailed = async () => {
  const d = await ensureDb();
  const rows = d.prepare("SELECT * FROM ferry_routes ORDER BY departure_port, arrival_port").all();
  return rows.map((r) => ({
    id: r.route_id,
    name: `${r.departure_port} → ${r.arrival_port}`,
    departure: r.departure_port,
    arrival: r.arrival_port,
    distanceKm: r.distance_km,
    durationMinutes: r.duration_minutes,
    basePrice: r.base_fare,
    frequency: r.status,
    description: "",
    imageKey: "ferry-1",
    boatIds: [],
    boats: [],
    schedule: [],
  }));
};

export const getRouteDetailed = async (id) => {
  const d = await ensureDb();
  const r = d.prepare("SELECT * FROM ferry_routes WHERE route_id = ?").get(id);
  if (!r) return null;
  const sched = d.prepare("SELECT departure_time AS time, NULL as available_seats FROM schedules WHERE route_id = ? ORDER BY departure_time").all(id);
  const schedule = sched.map((s) => ({ time: s.time, availableSeats: s.available_seats ?? null }));
  return {
    id: r.route_id,
    name: `${r.departure_port} → ${r.arrival_port}`,
    departure: r.departure_port,
    arrival: r.arrival_port,
    distanceKm: r.distance_km,
    durationMinutes: r.duration_minutes,
    basePrice: r.base_fare,
    frequency: r.status,
    description: r.description ?? "",
    imageKey: "ferry-1",
    boatIds: [],
    boats: [],
    schedule,
  };
};

export const createRoute = async (data) => {
  const d = await ensureDb();
  const id = data.id ?? data.route_id ?? randomUUID();
  d.prepare(
    `INSERT INTO ferry_routes (route_id, departure_port, arrival_port, distance_km, duration_minutes, base_fare, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, data.departure ?? data.departure_port, data.arrival ?? data.arrival_port, data.distanceKm ?? data.distance_km ?? 0, data.durationMinutes ?? data.duration_minutes ?? 0, data.basePrice ?? data.base_fare ?? 0, data.status ?? 'active');
  return await getRouteDetailed(id);
};

export const updateRoute = async (id, updates) => {
  const d = await ensureDb();
  const existing = d.prepare("SELECT * FROM ferry_routes WHERE route_id = ?").get(id);
  if (!existing) return null;
  const stmt = d.prepare(
    `UPDATE ferry_routes SET departure_port = coalesce(?, departure_port), arrival_port = coalesce(?, arrival_port), distance_km = coalesce(?, distance_km), duration_minutes = coalesce(?, duration_minutes), base_fare = coalesce(?, base_fare), status = coalesce(?, status) WHERE route_id = ?`
  );
  stmt.run(updates.departure ?? updates.departure_port, updates.arrival ?? updates.arrival_port, updates.distanceKm ?? updates.distance_km, updates.durationMinutes ?? updates.duration_minutes, updates.basePrice ?? updates.base_fare, updates.status, id);
  return await getRouteDetailed(id);
};

export const updateRoutePrice = async (id, basePrice) => {
  const d = await ensureDb();
  const r = d.prepare("SELECT * FROM ferry_routes WHERE route_id = ?").get(id);
  if (!r) return null;
  d.prepare("UPDATE ferry_routes SET base_fare = ? WHERE route_id = ?").run(basePrice, id);
  return await getRouteDetailed(id);
};

export const deleteRoute = async (id) => {
  const d = await ensureDb();
  const info = d.prepare("DELETE FROM ferry_routes WHERE route_id = ?").run(id);
  return info.changes > 0;
};

export const listLocations = async () => {
  const d = await ensureDb();
  const rows = d.prepare("SELECT departure_port, arrival_port FROM ferry_routes").all();
  const departures = Array.from(new Set(rows.map((r) => r.departure_port))).sort();
  const arrivals = Array.from(new Set(rows.map((r) => r.arrival_port))).sort();
  const all = Array.from(new Set([...departures, ...arrivals])).sort();
  return { departures, arrivals, all };
};

export const listBoatsDetailed = async () => {
  const d = await ensureDb();
  const rows = d.prepare("SELECT * FROM ferries ORDER BY ferry_name").all();
  return rows.map((b) => ({ id: b.ferry_id, name: b.ferry_name, type: b.status, capacity: b.total_capacity, amenities: [], status: b.status, routeIds: [] }));
};

export const getBoatDetailed = async (id) => {
  const d = await ensureDb();
  const b = d.prepare("SELECT * FROM ferries WHERE ferry_id = ?").get(id);
  if (!b) return null;
  return { id: b.ferry_id, name: b.ferry_name, type: b.status, capacity: b.total_capacity, amenities: [], status: b.status, routeIds: [] };
};

export const createBoat = async (data) => {
  const d = await ensureDb();
  const id = data.id ?? data.ferry_id ?? randomUUID();
  d.prepare(`INSERT INTO ferries (ferry_id, ferry_name, ferry_number, total_capacity, available_seats, status) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(id, data.name ?? data.ferry_name, data.number ?? data.ferry_number ?? null, data.capacity ?? data.total_capacity ?? 0, data.availableSeats ?? data.available_seats ?? (data.capacity ?? data.total_capacity ?? 0), data.status ?? 'operational');
  return await getBoatDetailed(id);
};

export const updateBoat = async (id, updates) => {
  const d = await ensureDb();
  const b = d.prepare("SELECT * FROM ferries WHERE ferry_id = ?").get(id);
  if (!b) return null;
  d.prepare(`UPDATE ferries SET ferry_name = coalesce(?, ferry_name), ferry_number = coalesce(?, ferry_number), total_capacity = coalesce(?, total_capacity), available_seats = coalesce(?, available_seats), status = coalesce(?, status) WHERE ferry_id = ?`).run(updates.name, updates.number, updates.capacity, updates.availableSeats, updates.status, id);
  return await getBoatDetailed(id);
};

export const deleteBoat = async (id) => {
  const d = await ensureDb();
  const info = d.prepare("DELETE FROM ferries WHERE ferry_id = ?").run(id);
  return info.changes > 0;
};

export const searchAvailability = async ({ from, to, date, passengers }) => {
  const d = await ensureDb();
  // find matching routes
  const routes = d.prepare("SELECT * FROM ferry_routes WHERE lower(departure_port)=lower(?) AND lower(arrival_port)=lower(?)").all(from, to);
  return routes.map((route) => ({
    route: { id: route.route_id, name: `${route.departure_port} → ${route.arrival_port}`, departure: route.departure_port, arrival: route.arrival_port, basePrice: route.base_fare, schedule: [] },
    options: [],
  }));
};

export const recordPayment = async (payment) => {
  const d = await ensureDb();
  const id = payment.id ?? randomUUID();
  d.prepare(`INSERT INTO payments (payment_id, booking_id, user_id, amount, payment_method, payment_status, transaction_id) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(id, payment.bookingId ?? payment.booking_id, payment.userId ?? payment.user_id, payment.amount, payment.method ?? payment.payment_method, payment.status ?? payment.payment_status ?? 'success', payment.transactionId ?? payment.transaction_id ?? null);
  const row = d.prepare("SELECT * FROM payments WHERE payment_id = ?").get(id);
  return {
    id: row.payment_id,
    bookingId: row.booking_id,
    userId: row.user_id,
    amount: row.amount,
    method: row.payment_method,
    status: row.payment_status,
    transactionId: row.transaction_id,
    createdAt: row.payment_date,
  };
};

export const listPayments = async () => {
  const d = await ensureDb();
  const rows = d.prepare("SELECT * FROM payments ORDER BY payment_date DESC").all();
  return rows.map((r) => ({ id: r.payment_id, bookingId: r.booking_id, userId: r.user_id, amount: r.amount, method: r.payment_method, status: r.payment_status, transactionId: r.transaction_id, paymentDate: r.payment_date }));
};

// user helpers
export const getAllUsers = async () => {
  const d = await ensureDb();
  return d.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
};

export const getAdminByUsername = async (username) => {
  const d = await ensureDb();
  return d.prepare('SELECT * FROM admin_users WHERE lower(username)=lower(?)').get(username);
};

export const createAdmin = async ({ admin_id, username, password_hash }) => {
  const d = await ensureDb();
  const id = admin_id || randomUUID();
  d.prepare('INSERT INTO admin_users (admin_id, username, password_hash) VALUES (?, ?, ?)').run(id, username, password_hash);
  return d.prepare('SELECT * FROM admin_users WHERE admin_id = ?').get(id);
};

export const getUserById = async (id) => {
  const d = await ensureDb();
  return d.prepare('SELECT * FROM users WHERE user_id = ?').get(id);
};

export const getUserByEmail = async (email) => {
  const d = await ensureDb();
  return d.prepare('SELECT * FROM users WHERE lower(email)=lower(?)').get(email);
};

export const createUser = async ({ user_id, full_name, email, phone, password_hash, user_type, email_verified, otp_code, otp_expires }) => {
  const d = await ensureDb();
  const id = user_id || randomUUID();
  d.prepare(`INSERT INTO users (user_id, full_name, email, phone, password_hash, user_type, email_verified, otp_code, otp_expires) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, full_name, email, phone, password_hash, user_type || 'customer', email_verified ? 1 : 0, otp_code ?? null, otp_expires ?? null);
  return getUserById(id);
};

export const updateUser = async (id, updates) => {
  const d = await ensureDb();
  const stmt = d.prepare(`UPDATE users SET full_name = coalesce(?, full_name), phone = coalesce(?, phone), password_hash = coalesce(?, password_hash), user_type = coalesce(?, user_type), email_verified = coalesce(?, email_verified), otp_code = ?, otp_expires = ?, updated_at = datetime('now') WHERE user_id = ?`);
  stmt.run(updates.full_name, updates.phone, updates.password_hash, updates.user_type, updates.email_verified, updates.otp_code ?? null, updates.otp_expires ?? null, id);
  return getUserById(id);
};

export const deleteUser = async (id) => {
  const d = await ensureDb();
  const info = d.prepare('DELETE FROM users WHERE user_id = ?').run(id);
  return info.changes > 0;
};

// Booking transaction with seat locking (simple approach)
export const createBookingTransaction = async ({ userId, routeId, ferryId, travelDate, travelTime, passengerCount, totalAmount, bookingReference }) => {
  const d = await ensureDb();
  const bookingId = randomUUID();
  const tx = d.transaction(() => {
    // check available seats
    const ferry = d.prepare("SELECT available_seats FROM ferries WHERE ferry_id = ?").get(ferryId);
    if (!ferry) throw new Error("Ferry not found");
    if (ferry.available_seats < passengerCount) throw new Error("Not enough seats available");
    // decrement seats
    d.prepare("UPDATE ferries SET available_seats = available_seats - ? WHERE ferry_id = ?").run(passengerCount, ferryId);
    // insert booking
    d.prepare(`INSERT INTO bookings (booking_id, user_id, route_id, ferry_id, travel_date, travel_time, passenger_count, total_amount, booking_status, booking_reference) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(bookingId, userId, routeId, ferryId, travelDate, travelTime, passengerCount, totalAmount, 'confirmed', bookingReference);
  });

  try {
    tx();
  } catch (err) {
    throw err;
  }

  const booking = d.prepare("SELECT * FROM bookings WHERE booking_id = ?").get(bookingId);
  return booking;
};

export const createTicket = async ({ ticket_id, booking_id, passenger_name, passenger_age, seat_number, ticket_number, qr_code_data }) => {
  const d = await ensureDb();
  const id = ticket_id || randomUUID();
  d.prepare(`INSERT INTO tickets (ticket_id, booking_id, passenger_name, passenger_age, seat_number, ticket_number, qr_code_data) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(id, booking_id, passenger_name, passenger_age ?? null, seat_number ?? null, ticket_number, qr_code_data ?? null);
  return d.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(id);
};

export const getTicketsByBooking = async (bookingId) => {
  const d = await ensureDb();
  return d.prepare('SELECT * FROM tickets WHERE booking_id = ?').all(bookingId);
};

export default {
  listRoutesDetailed,
  getRouteDetailed,
  createRoute,
  updateRoute,
  updateRoutePrice,
  deleteRoute,
  listLocations,
  listBoatsDetailed,
  getBoatDetailed,
  createBoat,
  updateBoat,
  deleteBoat,
  searchAvailability,
  recordPayment,
  listPayments,
  createBookingTransaction,
  createTicket,
  getTicketsByBooking,
};
