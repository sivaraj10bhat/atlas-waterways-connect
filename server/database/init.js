import fs from "fs";
import path from "path";

const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), "database/ferry_system.db");

export async function initDatabase() {
  // ensure folder exists
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  let Database;
  try {
    const mod = await import('better-sqlite3');
    Database = mod.default || mod;
  } catch (err) {
    console.warn('better-sqlite3 not installed; skipping DB init:', err?.message || err);
    return null;
  }

  const db = new Database(DB_PATH);
  // enable foreign keys
  db.pragma("foreign_keys = ON");

  const createTablesSQL = `
  BEGIN;

  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    password_hash TEXT NOT NULL,
    user_type TEXT NOT NULL DEFAULT 'customer',
    email_verified INTEGER NOT NULL DEFAULT 0,
    otp_code TEXT,
    otp_expires TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    admin_id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ferry_routes (
    route_id TEXT PRIMARY KEY,
    departure_port TEXT NOT NULL,
    arrival_port TEXT NOT NULL,
    distance_km INTEGER,
    duration_minutes INTEGER,
    base_fare INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS ferries (
    ferry_id TEXT PRIMARY KEY,
    ferry_name TEXT NOT NULL,
    ferry_number TEXT,
    total_capacity INTEGER NOT NULL,
    available_seats INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'operational'
  );

  CREATE TABLE IF NOT EXISTS schedules (
    schedule_id TEXT PRIMARY KEY,
    ferry_id TEXT NOT NULL,
    route_id TEXT NOT NULL,
    departure_time TEXT NOT NULL,
    arrival_time TEXT NOT NULL,
    days_of_week TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    FOREIGN KEY(ferry_id) REFERENCES ferries(ferry_id) ON DELETE CASCADE,
    FOREIGN KEY(route_id) REFERENCES ferry_routes(route_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bookings (
    booking_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    route_id TEXT NOT NULL,
    ferry_id TEXT NOT NULL,
    travel_date TEXT NOT NULL,
    travel_time TEXT NOT NULL,
    passenger_count INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    booking_status TEXT NOT NULL DEFAULT 'confirmed',
    booking_reference TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY(route_id) REFERENCES ferry_routes(route_id) ON DELETE CASCADE,
    FOREIGN KEY(ferry_id) REFERENCES ferries(ferry_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS payments (
    payment_id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    transaction_id TEXT,
    payment_date TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tickets (
    ticket_id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    passenger_name TEXT NOT NULL,
    passenger_age INTEGER,
    seat_number TEXT,
    ticket_number TEXT NOT NULL,
    qr_code_data TEXT,
    FOREIGN KEY(booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
  CREATE INDEX IF NOT EXISTS idx_bookings_route ON bookings(route_id);
  CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);

  COMMIT;
  `;

  db.exec(createTablesSQL);
  db.close();
  return DB_PATH;
}

// Auto-init when required by startup
if (process.env.AUTO_INIT_DB === "1") {
  // fire-and-forget
  initDatabase().catch((err) => console.warn('DB init failed:', err.message));
}
