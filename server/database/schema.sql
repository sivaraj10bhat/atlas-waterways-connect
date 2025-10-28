-- Routes table
CREATE TABLE IF NOT EXISTS routes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  departure TEXT NOT NULL,
  arrival TEXT NOT NULL,
  distance_km REAL NOT NULL CHECK(distance_km > 0),
  duration_minutes INTEGER NOT NULL CHECK(duration_minutes > 0),
  base_price REAL NOT NULL CHECK(base_price > 0),
  frequency TEXT,
  description TEXT,
  image_key TEXT DEFAULT 'ferry-1',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Ferries/Boats table
CREATE TABLE IF NOT EXISTS ferries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK(capacity > 0),
  amenities TEXT, -- JSON string
  status TEXT DEFAULT 'operational' CHECK(status IN ('operational', 'maintenance', 'retired')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Ferry-Route association (many-to-many)
CREATE TABLE IF NOT EXISTS ferry_routes (
  ferry_id TEXT NOT NULL,
  route_id TEXT NOT NULL,
  PRIMARY KEY (ferry_id, route_id),
  FOREIGN KEY (ferry_id) REFERENCES ferries(id) ON DELETE CASCADE,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

-- Route schedules (time slots with available seats)
CREATE TABLE IF NOT EXISTS route_schedules (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL,
  time TEXT NOT NULL,
  available_seats INTEGER NOT NULL CHECK(available_seats >= 0),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
  UNIQUE(route_id, time)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  booking_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  route_id TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount > 0),
  method TEXT NOT NULL CHECK(method IN ('card', 'upi', 'cash')),
  card_last4 TEXT,
  upi_id TEXT,
  status TEXT DEFAULT 'success' CHECK(status IN ('success', 'pending', 'failed')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

-- Create indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_routes_departure_arrival ON routes(departure, arrival);
CREATE INDEX IF NOT EXISTS idx_route_schedules_route_id ON route_schedules(route_id);
CREATE INDEX IF NOT EXISTS idx_ferry_routes_ferry_id ON ferry_routes(ferry_id);
CREATE INDEX IF NOT EXISTS idx_ferry_routes_route_id ON ferry_routes(route_id);
CREATE INDEX IF NOT EXISTS idx_payments_route_id ON payments(route_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking_reference ON payments(booking_reference);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);
