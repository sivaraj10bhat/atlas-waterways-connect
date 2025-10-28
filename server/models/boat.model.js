import db from "../database/connection.js";
import { randomUUID } from "crypto";

export function listBoatsDetailed() {
  const boats = db.prepare(`
    SELECT 
      id, name, type, capacity, amenities, status,
      created_at as createdAt, updated_at as updatedAt
    FROM ferries
  `).all();

  return boats.map((boat) => expandBoat(boat));
}

export function getBoatDetailed(id) {
  const boat = db.prepare(`
    SELECT 
      id, name, type, capacity, amenities, status,
      created_at as createdAt, updated_at as updatedAt
    FROM ferries
    WHERE id = ?
  `).get(id);

  return boat ? expandBoat(boat) : null;
}

function expandBoat(boat) {
  const routes = db.prepare(`
    SELECT 
      r.id, r.name, r.departure, r.arrival, 
      r.base_price as basePrice
    FROM routes r
    INNER JOIN ferry_routes fr ON r.id = fr.route_id
    WHERE fr.ferry_id = ?
  `).all(boat.id);

  const routeIds = routes.map((r) => r.id);

  return {
    ...boat,
    amenities: JSON.parse(boat.amenities || "[]"),
    routeIds,
    routes: routes.map((r) => ({
      id: r.id,
      name: r.name,
      departure: r.departure,
      arrival: r.arrival,
      basePrice: r.basePrice,
    })),
  };
}

export function createBoat(data) {
  const id = randomUUID();
  const routeIds = Array.isArray(data.routeIds) ? [...new Set(data.routeIds)] : [];

  const stmt = db.prepare(`
    INSERT INTO ferries (id, name, type, capacity, amenities, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    data.name,
    data.type,
    data.capacity,
    JSON.stringify(data.amenities || []),
    data.status || "operational",
  );

  // Link routes to boat
  const linkStmt = db.prepare("INSERT INTO ferry_routes (ferry_id, route_id) VALUES (?, ?)");
  routeIds.forEach((routeId) => {
    linkStmt.run(id, routeId);
  });

  return getBoatDetailed(id);
}

export function updateBoat(id, updates) {
  const existing = db.prepare("SELECT * FROM ferries WHERE id = ?").get(id);
  if (!existing) return null;

  const updates_list = [];
  const values = [];

  if (updates.name !== undefined) {
    updates_list.push("name = ?");
    values.push(updates.name);
  }
  if (updates.type !== undefined) {
    updates_list.push("type = ?");
    values.push(updates.type);
  }
  if (updates.capacity !== undefined) {
    updates_list.push("capacity = ?");
    values.push(updates.capacity);
  }
  if (updates.amenities !== undefined) {
    updates_list.push("amenities = ?");
    values.push(JSON.stringify(updates.amenities));
  }
  if (updates.status !== undefined) {
    updates_list.push("status = ?");
    values.push(updates.status);
  }

  if (updates_list.length > 0) {
    updates_list.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const stmt = db.prepare(`
      UPDATE ferries
      SET ${updates_list.join(", ")}
      WHERE id = ?
    `);
    stmt.run(...values);
  }

  // Handle route updates
  if (updates.routeIds !== undefined) {
    const uniqueRouteIds = [...new Set(updates.routeIds)];
    db.prepare("DELETE FROM ferry_routes WHERE ferry_id = ?").run(id);
    const linkStmt = db.prepare("INSERT INTO ferry_routes (ferry_id, route_id) VALUES (?, ?)");
    uniqueRouteIds.forEach((routeId) => {
      linkStmt.run(id, routeId);
    });
  }

  return getBoatDetailed(id);
}

export function deleteBoat(id) {
  const existing = db.prepare("SELECT * FROM ferries WHERE id = ?").get(id);
  if (!existing) return false;

  db.prepare("DELETE FROM ferries WHERE id = ?").run(id);
  return true;
}
