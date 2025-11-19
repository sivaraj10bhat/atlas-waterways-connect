import { randomUUID } from "crypto";
import { supabaseServer } from "../integrations/supabase.js";

if (!supabaseServer) {
  console.warn("Supabase server client not initialized. Ensure env vars are set.");
}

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

const ensureClient = () => {
  if (!supabaseServer) throw new Error("Supabase not configured");
  return supabaseServer;
};

const mapRouteRow = (row) => ({
  id: row.id,
  name: row.name,
  departure: row.departure,
  arrival: row.arrival,
  distanceKm: row.distance_km,
  durationMinutes: row.duration_minutes,
  basePrice: row.base_price,
  frequency: row.frequency,
  description: row.description,
  imageKey: row.image_key,
  boatIds: [],
  schedule: [],
});

export const listRoutesDetailed = async () => {
  const s = ensureClient();
  const { data: routes, error } = await s.from("routes").select("*").order("name");
  if (error) throw error;
  const ids = routes.map((r) => r.id);
  const [{ data: rb }, { data: boats }, { data: sched } ] = await Promise.all([
    s.from("route_boats").select("route_id, boat_id").in("route_id", ids),
    s.from("boats").select("*").order("name"),
    s.from("route_schedules").select("route_id, time, available_seats").in("route_id", ids).order("time"),
  ]);
  const boatsById = new Map((boats ?? []).map((b) => [b.id, b]));
  return (routes ?? []).map((r) => {
    const base = mapRouteRow(r);
    const myBoatIds = (rb ?? []).filter((x) => x.route_id === r.id).map((x) => x.boat_id);
    base.boatIds = myBoatIds;
    base.boats = myBoatIds
      .map((id) => boatsById.get(id))
      .filter(Boolean)
      .map((b) => ({
        id: b.id,
        name: b.name,
        type: b.type,
        capacity: b.capacity,
        amenities: b.amenities ?? [],
        status: b.status,
        routeIds: [],
      }));
    base.schedule = (sched ?? [])
      .filter((x) => x.route_id === r.id)
      .map((s) => ({ time: s.time, availableSeats: s.available_seats }));
    return base;
  });
};

export const getRouteDetailed = async (id) => {
  const s = ensureClient();
  const { data: r, error } = await s.from("routes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!r) return null;
  const [{ data: rb }, { data: boats }, { data: sched }] = await Promise.all([
    s.from("route_boats").select("route_id, boat_id").eq("route_id", id),
    s.from("boats").select("*").order("name"),
    s.from("route_schedules").select("route_id, time, available_seats").eq("route_id", id).order("time"),
  ]);
  const boatsById = new Map((boats ?? []).map((b) => [b.id, b]));
  const base = mapRouteRow(r);
  const myBoatIds = (rb ?? []).map((x) => x.boat_id);
  base.boatIds = myBoatIds;
  base.boats = myBoatIds
    .map((bid) => boatsById.get(bid))
    .filter(Boolean)
    .map((b) => ({ id: b.id, name: b.name, type: b.type, capacity: b.capacity, amenities: b.amenities ?? [], status: b.status, routeIds: [] }));
  base.schedule = (sched ?? []).map((s) => ({ time: s.time, availableSeats: s.available_seats }));
  return base;
};

export const listLocations = async () => {
  const s = ensureClient();
  const { data: routes, error } = await s.from("routes").select("departure, arrival");
  if (error) throw error;
  const departures = Array.from(new Set((routes ?? []).map((r) => r.departure))).sort();
  const arrivals = Array.from(new Set((routes ?? []).map((r) => r.arrival))).sort();
  const all = Array.from(new Set([...departures, ...arrivals])).sort();
  return { departures, arrivals, all };
};

export const createRoute = async (data) => {
  const s = ensureClient();
  const id = randomUUID();
  const route = {
    id,
    name: data.name,
    departure: data.departure,
    arrival: data.arrival,
    distance_km: data.distanceKm,
    duration_minutes: data.durationMinutes,
    base_price: data.basePrice,
    frequency: data.frequency,
    description: data.description,
    image_key: data.imageKey ?? "ferry-1",
  };
  const { error } = await s.from("routes").insert(route);
  if (error) throw error;
  const boatIds = [...new Set(data.boatIds ?? [])];
  if (boatIds.length) {
    const { error: e2 } = await s.from("route_boats").insert(boatIds.map((bid) => ({ route_id: id, boat_id: bid })));
    if (e2) throw e2;
  }
  const schedule = (data.schedule ?? generateDefaultSchedule()).map((slot) => ({ route_id: id, time: slot.time, available_seats: slot.availableSeats }));
  if (schedule.length) {
    const { error: e3 } = await s.from("route_schedules").insert(schedule);
    if (e3) throw e3;
  }
  return await getRouteDetailed(id);
};

export const updateRoute = async (id, updates) => {
  const s = ensureClient();
  const patch = {};
  if (updates.name !== undefined) patch.name = updates.name;
  if (updates.departure !== undefined) patch.departure = updates.departure;
  if (updates.arrival !== undefined) patch.arrival = updates.arrival;
  if (updates.distanceKm !== undefined) patch.distance_km = updates.distanceKm;
  if (updates.durationMinutes !== undefined) patch.duration_minutes = updates.durationMinutes;
  if (updates.basePrice !== undefined) patch.base_price = updates.basePrice;
  if (updates.frequency !== undefined) patch.frequency = updates.frequency;
  if (updates.description !== undefined) patch.description = updates.description;
  if (updates.imageKey !== undefined) patch.image_key = updates.imageKey;
  if (Object.keys(patch).length) {
    const { error } = await s.from("routes").update(patch).eq("id", id);
    if (error) throw error;
  }
  if (updates.boatIds !== undefined) {
    const uniqueBoatIds = [...new Set(updates.boatIds)];
    // Replace associations
    const { error: delErr } = await s.from("route_boats").delete().eq("route_id", id);
    if (delErr) throw delErr;
    if (uniqueBoatIds.length) {
      const { error: insErr } = await s
        .from("route_boats")
        .insert(uniqueBoatIds.map((bid) => ({ route_id: id, boat_id: bid })));
      if (insErr) throw insErr;
    }
  }
  if (updates.schedule !== undefined) {
    const { error: delErr } = await s.from("route_schedules").delete().eq("route_id", id);
    if (delErr) throw delErr;
    const schedRows = updates.schedule.map((slot) => ({ route_id: id, time: slot.time, available_seats: slot.availableSeats }));
    if (schedRows.length) {
      const { error: insErr } = await s.from("route_schedules").insert(schedRows);
      if (insErr) throw insErr;
    }
  }
  return await getRouteDetailed(id);
};

export const updateRoutePrice = async (id, basePrice) => {
  const s = ensureClient();
  const { error } = await s.from("routes").update({ base_price: basePrice }).eq("id", id);
  if (error) throw error;
  return await getRouteDetailed(id);
};

export const deleteRoute = async (id) => {
  const s = ensureClient();
  // Cascade manually
  await s.from("route_boats").delete().eq("route_id", id);
  await s.from("route_schedules").delete().eq("route_id", id);
  const { error } = await s.from("routes").delete().eq("id", id);
  if (error) throw error;
  return true;
};

export const listBoatsDetailed = async () => {
  const s = ensureClient();
  const { data: boats, error } = await s.from("boats").select("*").order("name");
  if (error) throw error;
  const ids = (boats ?? []).map((b) => b.id);
  const { data: rb } = await s.from("route_boats").select("route_id, boat_id").in("boat_id", ids);
  const routesByBoat = new Map();
  (rb ?? []).forEach((x) => {
    const list = routesByBoat.get(x.boat_id) ?? [];
    list.push(x.route_id);
    routesByBoat.set(x.boat_id, list);
  });
  return (boats ?? []).map((b) => ({
    id: b.id,
    name: b.name,
    type: b.type,
    capacity: b.capacity,
    amenities: b.amenities ?? [],
    status: b.status,
    routeIds: routesByBoat.get(b.id) ?? [],
  }));
};

export const getBoatDetailed = async (id) => {
  const s = ensureClient();
  const { data: b, error } = await s.from("boats").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!b) return null;
  const { data: rb } = await s.from("route_boats").select("route_id").eq("boat_id", id);
  const routeIds = (rb ?? []).map((x) => x.route_id);
  return { id: b.id, name: b.name, type: b.type, capacity: b.capacity, amenities: b.amenities ?? [], status: b.status, routeIds };
};

export const createBoat = async (data) => {
  const s = ensureClient();
  const id = randomUUID();
  const boat = {
    id,
    name: data.name,
    type: data.type,
    capacity: data.capacity,
    amenities: data.amenities ?? [],
    status: data.status ?? "operational",
  };
  const { error } = await s.from("boats").insert(boat);
  if (error) throw error;
  const routeIds = [...new Set(data.routeIds ?? [])];
  if (routeIds.length) {
    const { error: e2 } = await s.from("route_boats").insert(routeIds.map((rid) => ({ route_id: rid, boat_id: id })));
    if (e2) throw e2;
  }
  return await getBoatDetailed(id);
};

export const updateBoat = async (id, updates) => {
  const s = ensureClient();
  const patch = {};
  if (updates.name !== undefined) patch.name = updates.name;
  if (updates.type !== undefined) patch.type = updates.type;
  if (updates.capacity !== undefined) patch.capacity = updates.capacity;
  if (updates.amenities !== undefined) patch.amenities = updates.amenities;
  if (updates.status !== undefined) patch.status = updates.status;
  if (Object.keys(patch).length) {
    const { error } = await s.from("boats").update(patch).eq("id", id);
    if (error) throw error;
  }
  if (updates.routeIds !== undefined) {
    const uniqueRouteIds = [...new Set(updates.routeIds)];
    await s.from("route_boats").delete().eq("boat_id", id);
    if (uniqueRouteIds.length) {
      const { error: e2 } = await s.from("route_boats").insert(uniqueRouteIds.map((rid) => ({ route_id: rid, boat_id: id })));
      if (e2) throw e2;
    }
  }
  return await getBoatDetailed(id);
};

export const deleteBoat = async (id) => {
  const s = ensureClient();
  await s.from("route_boats").delete().eq("boat_id", id);
  const { error } = await s.from("boats").delete().eq("id", id);
  if (error) throw error;
  return true;
};

export const searchAvailability = async ({ from, to, date, passengers }) => {
  const s = ensureClient();
  const { data: routes, error } = await s
    .from("routes")
    .select("*")
    .eq("departure", from)
    .eq("arrival", to);
  if (error) throw error;
  const ids = (routes ?? []).map((r) => r.id);
  const [{ data: sched }, { data: rb }, { data: boats }] = await Promise.all([
    s.from("route_schedules").select("route_id, time, available_seats").in("route_id", ids),
    s.from("route_boats").select("route_id, boat_id").in("route_id", ids),
    s.from("boats").select("id, name").order("name"),
  ]);
  const boatsById = new Map((boats ?? []).map((b) => [b.id, b]));
  return (routes ?? []).map((route) => {
    const myBoatIds = (rb ?? []).filter((x) => x.route_id === route.id).map((x) => x.boat_id);
    const detailedRoute = mapRouteRow(route);
    detailedRoute.boats = myBoatIds.map((bid) => boatsById.get(bid)).filter(Boolean).map((b) => ({ id: b.id, name: b.name }));
    return {
      route: detailedRoute,
      options: (sched ?? [])
        .filter((slt) => slt.route_id === route.id)
        .map((slot) => ({
          optionId: `${route.id}-${slot.time.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`,
          time: slot.time,
          availableSeats: slot.available_seats,
          pricePerPassenger: route.base_price,
          totalPrice: route.base_price * passengers,
          boats: detailedRoute.boats,
          date,
        })),
    };
  });
};

export const recordPayment = async (payment) => {
  const s = ensureClient();
  const entry = {
    id: randomUUID(),
    booking_reference: payment.bookingReference,
    customer_name: payment.customerName,
    route_id: payment.routeId,
    amount: payment.amount,
    method: payment.method,
    card_last4: payment.method === "card" ? payment.card.number.slice(-4) : null,
    upi_id: payment.method === "upi" ? payment.upi.id : null,
    status: "success",
    created_at: new Date().toISOString(),
  };
  const { error } = await s.from("payments").insert(entry);
  if (error) throw error;
  return {
    id: entry.id,
    bookingReference: entry.booking_reference,
    customerName: entry.customer_name,
    routeId: entry.route_id,
    amount: entry.amount,
    method: entry.method,
    cardLast4: entry.card_last4,
    upiId: entry.upi_id,
    status: entry.status,
    createdAt: entry.created_at,
  };
};

export const listPayments = async () => {
  const s = ensureClient();
  const { data, error } = await s.from("payments").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => ({
    id: p.id,
    bookingReference: p.booking_reference,
    customerName: p.customer_name,
    routeId: p.route_id,
    amount: p.amount,
    method: p.method,
    cardLast4: p.card_last4,
    upiId: p.upi_id,
    status: p.status,
    createdAt: p.created_at,
  }));
};
