import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import * as memory from "./store.js";

const DB_FILE = process.env.LOCAL_DB_PATH || path.resolve(process.cwd(), "server/data/local-db.json");

let routes = new Map();
let boats = new Map();
let payments = [];

const loadFromDisk = () => {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, { encoding: "utf8" });
      const parsed = JSON.parse(raw);
      routes = new Map((parsed.routes ?? []).map((r) => [r.id, r]));
      boats = new Map((parsed.boats ?? []).map((b) => [b.id, b]));
      payments = parsed.payments ?? [];
      console.log("Local DB loaded from", DB_FILE);
      return;
    } catch (err) {
      console.warn("Failed to load local DB file, will fallback to seeded memory data:", err.message);
    }
  }

  // fallback: use memory store seeded data
  try {
    const memRoutes = memory.listRoutesDetailed();
    const memBoats = memory.listBoatsDetailed();
    const memPayments = memory.listPayments();
    // memRoutes and memBoats return expanded objects; ensure boatIds exist
    memRoutes.forEach((r) => {
      routes.set(r.id, {
        id: r.id,
        name: r.name,
        departure: r.departure,
        arrival: r.arrival,
        distanceKm: r.distanceKm,
        durationMinutes: r.durationMinutes,
        basePrice: r.basePrice,
        frequency: r.frequency,
        description: r.description,
        imageKey: r.imageKey,
        boatIds: Array.isArray(r.boatIds) ? [...r.boatIds] : (Array.isArray(r.boats) ? r.boats.map((b) => b.id) : []),
        schedule: Array.isArray(r.schedule) ? r.schedule.map((s) => ({ ...s })) : [],
      });
    });
    memBoats.forEach((b) => {
      boats.set(b.id, {
        id: b.id,
        name: b.name,
        type: b.type,
        capacity: b.capacity,
        amenities: Array.isArray(b.amenities) ? [...b.amenities] : [],
        status: b.status,
        routeIds: Array.isArray(b.routeIds) ? [...b.routeIds] : (Array.isArray(b.routes) ? b.routes.map((r) => r.id) : []),
      });
    });
    payments = Array.isArray(memPayments) ? memPayments.map((p) => ({ ...p })) : [];
    persist();
    console.log("Local DB initialized from memory store and persisted to", DB_FILE);
  } catch (err) {
    console.error("Failed to initialize local DB from memory store:", err);
    throw err;
  }
};

const persist = () => {
  const payload = {
    routes: Array.from(routes.values()),
    boats: Array.from(boats.values()),
    payments,
  };
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), { encoding: "utf8" });
  } catch (err) {
    console.error("Failed to persist local DB:", err);
  }
};

const expandRoute = (route) => {
  const r = { ...route, boatIds: [...(route.boatIds ?? [])], schedule: (route.schedule ?? []).map((s) => ({ ...s })) };
  r.boats = (r.boatIds ?? []).map((bid) => boats.get(bid)).filter(Boolean).map((b) => ({ ...b, routeIds: [...(b.routeIds ?? [])] }));
  return r;
};

const expandBoat = (boat) => {
  const b = { ...boat, amenities: [...(boat.amenities ?? [])], routeIds: [...(boat.routeIds ?? [])] };
  b.routes = (b.routeIds ?? []).map((rid) => {
    const rt = routes.get(rid);
    if (!rt) return null;
    return { id: rt.id, name: rt.name, departure: rt.departure, arrival: rt.arrival, basePrice: rt.basePrice };
  }).filter(Boolean);
  return b;
};

// initialize on import
loadFromDisk();

export const listRoutesDetailed = async () => Array.from(routes.values()).map((r) => expandRoute(r));
export const getRouteDetailed = async (id) => {
  const r = routes.get(id);
  return r ? expandRoute(r) : null;
};

export const listLocations = async () => {
  const departures = new Set();
  const arrivals = new Set();
  routes.forEach((route) => {
    departures.add(route.departure);
    arrivals.add(route.arrival);
  });
  const all = new Set([...departures, ...arrivals]);
  return {
    departures: Array.from(departures).sort(),
    arrivals: Array.from(arrivals).sort(),
    all: Array.from(all).sort(),
  };
};

export const createRoute = async (data) => {
  const id = randomUUID();
  const boatIds = [...new Set(data.boatIds ?? [])];
  const route = {
    id,
    name: data.name,
    departure: data.departure,
    arrival: data.arrival,
    distanceKm: data.distanceKm,
    durationMinutes: data.durationMinutes,
    basePrice: data.basePrice,
    frequency: data.frequency,
    description: data.description,
    imageKey: data.imageKey ?? "ferry-1",
    boatIds,
    schedule: (data.schedule ?? (function(){ return [ { time: "06:00 AM", availableSeats: 160 } ];})()).map((s) => ({ time: s.time, availableSeats: s.availableSeats })),
  };
  routes.set(id, route);
  boatIds.forEach((boatId) => {
    const b = boats.get(boatId);
    if (b && !b.routeIds.includes(id)) {
      b.routeIds = [...b.routeIds, id];
      boats.set(boatId, b);
    }
  });
  persist();
  return expandRoute(route);
};

export const updateRoute = async (id, updates) => {
  const route = routes.get(id);
  if (!route) return null;
  const next = { ...route };
  if (updates.name !== undefined) next.name = updates.name;
  if (updates.departure !== undefined) next.departure = updates.departure;
  if (updates.arrival !== undefined) next.arrival = updates.arrival;
  if (updates.distanceKm !== undefined) next.distanceKm = updates.distanceKm;
  if (updates.durationMinutes !== undefined) next.durationMinutes = updates.durationMinutes;
  if (updates.basePrice !== undefined) next.basePrice = updates.basePrice;
  if (updates.frequency !== undefined) next.frequency = updates.frequency;
  if (updates.description !== undefined) next.description = updates.description;
  if (updates.imageKey !== undefined) next.imageKey = updates.imageKey;
  if (updates.schedule !== undefined) next.schedule = updates.schedule.map((s) => ({ ...s }));

  if (updates.boatIds !== undefined) {
    const uniqueBoatIds = [...new Set(updates.boatIds)];
    const removed = (route.boatIds ?? []).filter((bid) => !uniqueBoatIds.includes(bid));
    const added = uniqueBoatIds.filter((bid) => !(route.boatIds ?? []).includes(bid));
    removed.forEach((bid) => {
      const b = boats.get(bid);
      if (b) {
        b.routeIds = (b.routeIds ?? []).filter((rid) => rid !== id);
        boats.set(bid, b);
      }
    });
    added.forEach((bid) => {
      const b = boats.get(bid);
      if (b) {
        b.routeIds = [...new Set([...(b.routeIds ?? []), id])];
        boats.set(bid, b);
      }
    });
    next.boatIds = uniqueBoatIds;
  }

  routes.set(id, next);
  persist();
  return expandRoute(next);
};

export const updateRoutePrice = async (id, basePrice) => {
  const route = routes.get(id);
  if (!route) return null;
  route.basePrice = basePrice;
  routes.set(id, route);
  persist();
  return expandRoute(route);
};

export const deleteRoute = async (id) => {
  const route = routes.get(id);
  if (!route) return false;
  (route.boatIds ?? []).forEach((bid) => {
    const b = boats.get(bid);
    if (b) {
      b.routeIds = (b.routeIds ?? []).filter((rid) => rid !== id);
      boats.set(bid, b);
    }
  });
  routes.delete(id);
  persist();
  return true;
};

export const listBoatsDetailed = async () => Array.from(boats.values()).map((b) => expandBoat(b));
export const getBoatDetailed = async (id) => {
  const b = boats.get(id);
  return b ? expandBoat(b) : null;
};

export const createBoat = async (data) => {
  const id = randomUUID();
  const boat = {
    id,
    name: data.name,
    type: data.type,
    capacity: data.capacity,
    amenities: Array.isArray(data.amenities) ? [...data.amenities] : [],
    status: data.status ?? "operational",
    routeIds: [...new Set(data.routeIds ?? [])],
  };
  boats.set(id, boat);
  (boat.routeIds ?? []).forEach((rid) => {
    const r = routes.get(rid);
    if (r && !(r.boatIds ?? []).includes(id)) {
      r.boatIds = [...new Set([...(r.boatIds ?? []), id])];
      routes.set(rid, r);
    }
  });
  persist();
  return expandBoat(boat);
};

export const updateBoat = async (id, updates) => {
  const boat = boats.get(id);
  if (!boat) return null;
  const next = { ...boat };
  if (updates.name !== undefined) next.name = updates.name;
  if (updates.type !== undefined) next.type = updates.type;
  if (updates.capacity !== undefined) next.capacity = updates.capacity;
  if (updates.amenities !== undefined) next.amenities = [...updates.amenities];
  if (updates.status !== undefined) next.status = updates.status;
  if (updates.routeIds !== undefined) {
    const uniqueRouteIds = [...new Set(updates.routeIds)];
    const removed = (next.routeIds ?? []).filter((rid) => !uniqueRouteIds.includes(rid));
    const added = uniqueRouteIds.filter((rid) => !(next.routeIds ?? []).includes(rid));
    removed.forEach((rid) => {
      const r = routes.get(rid);
      if (r) r.boatIds = (r.boatIds ?? []).filter((bid) => bid !== id);
    });
    added.forEach((rid) => {
      const r = routes.get(rid);
      if (r) r.boatIds = [...new Set([...(r.boatIds ?? []), id])];
    });
    next.routeIds = uniqueRouteIds;
  }
  boats.set(id, next);
  persist();
  return expandBoat(next);
};

export const deleteBoat = async (id) => {
  const boat = boats.get(id);
  if (!boat) return false;
  (boat.routeIds ?? []).forEach((rid) => {
    const r = routes.get(rid);
    if (r) r.boatIds = (r.boatIds ?? []).filter((bid) => bid !== id);
  });
  boats.delete(id);
  persist();
  return true;
};

export const searchAvailability = async ({ from, to, date, passengers }) => {
  const normalizedFrom = from.trim().toLowerCase();
  const normalizedTo = to.trim().toLowerCase();
  return Array.from(routes.values())
    .filter((route) => route.departure.trim().toLowerCase() === normalizedFrom && route.arrival.trim().toLowerCase() === normalizedTo)
    .map((route) => {
      const detailedRoute = expandRoute(route);
      return {
        route: detailedRoute,
        options: (detailedRoute.schedule ?? []).map((slot) => ({
          optionId: `${route.id}-${slot.time.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`,
          time: slot.time,
          availableSeats: slot.availableSeats,
          pricePerPassenger: detailedRoute.basePrice,
          totalPrice: detailedRoute.basePrice * passengers,
          boats: detailedRoute.boats.map((boat) => ({ id: boat.id, name: boat.name })),
          date,
        })),
      };
    });
};

export const recordPayment = async (payment) => {
  const entry = {
    id: randomUUID(),
    bookingReference: payment.bookingReference,
    customerName: payment.customerName,
    routeId: payment.routeId,
    amount: payment.amount,
    method: payment.method,
    cardLast4: payment.method === "card" ? payment.card.number.slice(-4) : null,
    upiId: payment.method === "upi" ? payment.upi.id : null,
    status: "success",
    createdAt: new Date().toISOString(),
  };
  payments.unshift(entry);
  // keep file small: cap payments list at 2000
  if (payments.length > 2000) payments = payments.slice(0, 2000);
  persist();
  return entry;
};

export const listPayments = async () => payments.slice();
