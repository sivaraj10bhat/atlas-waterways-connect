import db from "../database/connection.js";
import { randomUUID } from "crypto";

const DEFAULT_SCHEDULE_TIMES = [
  "06:00 AM",
  "08:00 AM",
  "10:00 AM",
  "12:00 PM",
  "02:00 PM",
  "04:00 PM",
  "06:00 PM",
];

const generateDefaultSchedule = (capacity = 160) => {
  return DEFAULT_SCHEDULE_TIMES.map((time, index) => ({
    time,
    availableSeats: Math.max(Math.round(capacity - index * capacity * 0.12), Math.round(capacity * 0.35)),
  }));
};

export function listRoutesDetailed() {
  const routes = db.prepare(`
    SELECT 
      r.id, r.name, r.departure, r.arrival, 
      r.distance_km as distanceKm, r.duration_minutes as durationMinutes, 
      r.base_price as basePrice, r.frequency, r.description, r.image_key as imageKey,
      r.created_at as createdAt, r.updated_at as updatedAt
    FROM routes r
  `).all();

  return routes.map((route) => expandRoute(route));
}

export function getRouteDetailed(id) {
  const route = db.prepare(`
    SELECT 
      r.id, r.name, r.departure, r.arrival, 
      r.distance_km as distanceKm, r.duration_minutes as durationMinutes, 
      r.base_price as basePrice, r.frequency, r.description, r.image_key as imageKey,
      r.created_at as createdAt, r.updated_at as updatedAt
    FROM routes r
    WHERE r.id = ?
  `).get(id);

  return route ? expandRoute(route) : null;
}

function expandRoute(route) {
  const schedules = db.prepare(`
    SELECT id, time, available_seats as availableSeats
    FROM route_schedules
    WHERE route_id = ?
    ORDER BY time
  `).all(route.id);

  const boats = db.prepare(`
    SELECT 
      f.id, f.name, f.type, f.capacity, 
      f.amenities, f.status,
      f.created_at as createdAt, f.updated_at as updatedAt
    FROM ferries f
    INNER JOIN ferry_routes fr ON f.id = fr.ferry_id
    WHERE fr.route_id = ?
  `).all(route.id);

  const boatIds = boats.map((b) => b.id);

  return {
    ...route,
    boatIds,
    schedule: schedules,
    boats: boats.map((boat) => ({
      ...boat,
      amenities: JSON.parse(boat.amenities || "[]"),
    })),
  };
}

export function createRoute(data) {
  const id = randomUUID();
  const boatIds = Array.isArray(data.boatIds) ? [...new Set(data.boatIds)] : [];

  const stmt = db.prepare(`
    INSERT INTO routes (id, name, departure, arrival, distance_km, duration_minutes, base_price, frequency, description, image_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    data.name,
    data.departure,
    data.arrival,
    data.distanceKm,
    data.durationMinutes,
    data.basePrice,
    data.frequency,
    data.description,
    data.imageKey || "ferry-1",
  );

  // Create default schedules
  const scheduleStmt = db.prepare(`
    INSERT INTO route_schedules (id, route_id, time, available_seats)
    VALUES (?, ?, ?, ?)
  `);

  // Get capacity from first boat if available
  let capacity = 160;
  if (boatIds.length > 0) {
    const boat = db.prepare("SELECT capacity FROM ferries WHERE id = ?").get(boatIds[0]);
    if (boat) capacity = boat.capacity;
  }

  const schedule = generateDefaultSchedule(capacity);
  schedule.forEach((slot) => {
    scheduleStmt.run(randomUUID(), id, slot.time, slot.availableSeats);
  });

  // Link boats to route
  const linkStmt = db.prepare("INSERT INTO ferry_routes (ferry_id, route_id) VALUES (?, ?)");
  boatIds.forEach((boatId) => {
    linkStmt.run(boatId, id);
  });

  return getRouteDetailed(id);
}

export function updateRoute(id, updates) {
  const existing = db.prepare("SELECT * FROM routes WHERE id = ?").get(id);
  if (!existing) return null;

  const updates_list = [];
  const values = [];

  if (updates.name !== undefined) {
    updates_list.push("name = ?");
    values.push(updates.name);
  }
  if (updates.departure !== undefined) {
    updates_list.push("departure = ?");
    values.push(updates.departure);
  }
  if (updates.arrival !== undefined) {
    updates_list.push("arrival = ?");
    values.push(updates.arrival);
  }
  if (updates.distanceKm !== undefined) {
    updates_list.push("distance_km = ?");
    values.push(updates.distanceKm);
  }
  if (updates.durationMinutes !== undefined) {
    updates_list.push("duration_minutes = ?");
    values.push(updates.durationMinutes);
  }
  if (updates.basePrice !== undefined) {
    updates_list.push("base_price = ?");
    values.push(updates.basePrice);
  }
  if (updates.frequency !== undefined) {
    updates_list.push("frequency = ?");
    values.push(updates.frequency);
  }
  if (updates.description !== undefined) {
    updates_list.push("description = ?");
    values.push(updates.description);
  }
  if (updates.imageKey !== undefined) {
    updates_list.push("image_key = ?");
    values.push(updates.imageKey);
  }

  if (updates_list.length > 0) {
    updates_list.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const stmt = db.prepare(`
      UPDATE routes
      SET ${updates_list.join(", ")}
      WHERE id = ?
    `);
    stmt.run(...values);
  }

  // Handle schedule updates
  if (updates.schedule !== undefined) {
    db.prepare("DELETE FROM route_schedules WHERE route_id = ?").run(id);
    const scheduleStmt = db.prepare(`
      INSERT INTO route_schedules (id, route_id, time, available_seats)
      VALUES (?, ?, ?, ?)
    `);
    updates.schedule.forEach((slot) => {
      scheduleStmt.run(randomUUID(), id, slot.time, slot.availableSeats);
    });
  }

  // Handle boat updates
  if (updates.boatIds !== undefined) {
    const uniqueBoatIds = [...new Set(updates.boatIds)];
    db.prepare("DELETE FROM ferry_routes WHERE route_id = ?").run(id);
    const linkStmt = db.prepare("INSERT INTO ferry_routes (ferry_id, route_id) VALUES (?, ?)");
    uniqueBoatIds.forEach((boatId) => {
      linkStmt.run(boatId, id);
    });
  }

  return getRouteDetailed(id);
}

export function updateRoutePrice(id, basePrice) {
  const existing = db.prepare("SELECT * FROM routes WHERE id = ?").get(id);
  if (!existing) return null;

  db.prepare("UPDATE routes SET base_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(basePrice, id);
  return getRouteDetailed(id);
}

export function deleteRoute(id) {
  const existing = db.prepare("SELECT * FROM routes WHERE id = ?").get(id);
  if (!existing) return false;

  db.prepare("DELETE FROM routes WHERE id = ?").run(id);
  return true;
}

export function listLocations() {
  const result = db.prepare(`
    SELECT DISTINCT departure FROM routes
    UNION
    SELECT DISTINCT arrival FROM routes
  `).all();

  const departures = db.prepare("SELECT DISTINCT departure FROM routes ORDER BY departure").all().map((r) => r.departure);
  const arrivals = db.prepare("SELECT DISTINCT arrival FROM routes ORDER BY arrival").all().map((r) => r.arrival);

  const all = [...new Set([...departures, ...arrivals])].sort();

  return {
    departures,
    arrivals,
    all,
  };
}
