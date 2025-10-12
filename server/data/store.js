import { randomUUID } from "crypto";

const routes = new Map();
const boats = new Map();
const payments = [];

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

const cloneSchedule = (schedule) => schedule.map((slot) => ({ ...slot }));

const cloneBoat = (boat) => ({
  ...boat,
  amenities: [...boat.amenities],
  routeIds: [...boat.routeIds],
});

const cloneRoute = (route) => ({
  ...route,
  boatIds: [...route.boatIds],
  schedule: cloneSchedule(route.schedule),
});

const expandRoute = (route) => {
  const expanded = cloneRoute(route);
  expanded.boats = expanded.boatIds
    .map((boatId) => boats.get(boatId))
    .filter(Boolean)
    .map((boat) => ({
      ...cloneBoat(boat),
    }));
  return expanded;
};

const expandBoat = (boat) => {
  const expanded = cloneBoat(boat);
  expanded.routes = expanded.routeIds
    .map((routeId) => routes.get(routeId))
    .filter(Boolean)
    .map((route) => ({
      id: route.id,
      name: route.name,
      departure: route.departure,
      arrival: route.arrival,
      basePrice: route.basePrice,
    }));
  return expanded;
};

const linkBoatToRoute = (boatId, routeId) => {
  const route = routes.get(routeId);
  const boat = boats.get(boatId);
  if (!route || !boat) {
    return;
  }
  if (!route.boatIds.includes(boatId)) {
    route.boatIds = [...route.boatIds, boatId];
  }
  if (!boat.routeIds.includes(routeId)) {
    boat.routeIds = [...boat.routeIds, routeId];
  }
  routes.set(routeId, route);
  boats.set(boatId, boat);
};

const unlinkBoatFromRoute = (boatId, routeId) => {
  const route = routes.get(routeId);
  const boat = boats.get(boatId);
  if (!route || !boat) {
    return;
  }
  if (route.boatIds.includes(boatId)) {
    route.boatIds = route.boatIds.filter((id) => id !== boatId);
  }
  if (boat.routeIds.includes(routeId)) {
    boat.routeIds = boat.routeIds.filter((id) => id !== routeId);
  }
  routes.set(routeId, route);
  boats.set(boatId, boat);
};

const seedData = () => {
  const seedBoats = [
    {
      id: "boat-kerala-pride",
      name: "MV Kerala Pride",
      type: "Standard",
      capacity: 220,
      amenities: ["AC Cabin", "Restrooms", "Cafeteria"],
      status: "operational",
    },
    {
      id: "boat-backwater-express",
      name: "MV Backwater Express",
      type: "Express",
      capacity: 180,
      amenities: ["AC Cabin", "Premium Seating", "WiFi"],
      status: "operational",
    },
    {
      id: "boat-coconut-cruiser",
      name: "MV Coconut Cruiser",
      type: "Standard",
      capacity: 160,
      amenities: ["Restrooms", "Onboard Snacks"],
      status: "operational",
    },
    {
      id: "boat-arabian-queen",
      name: "MV Arabian Queen",
      type: "Luxury",
      capacity: 190,
      amenities: ["AC Cabin", "Observation Deck", "WiFi", "Cafeteria"],
      status: "maintenance",
    },
    {
      id: "boat-vembanad-voyager",
      name: "MV Vembanad Voyager",
      type: "Express",
      capacity: 170,
      amenities: ["AC Cabin", "Recliner Seats", "Audio Guide"],
      status: "operational",
    },
    {
      id: "boat-malabar-star",
      name: "MV Malabar Star",
      type: "Standard",
      capacity: 200,
      amenities: ["Restrooms", "Open Deck"],
      status: "operational",
    },
  ];

  seedBoats.forEach((boat) => {
    boats.set(boat.id, {
      ...boat,
      routeIds: [],
    });
  });

  const seedRoutes = [
    {
      id: "route-ernakulam-vypeen",
      name: "Ernakulam to Vypeen",
      departure: "Ernakulam Main Jetty",
      arrival: "Vypeen Ferry Terminal",
      distanceKm: 8,
      durationMinutes: 25,
      basePrice: 50,
      frequency: "Every 30 minutes",
      description:
        "Experience the bustling harbour views while crossing from mainland Ernakulam to the island of Vypeen. This commuter favourite combines efficiency with scenic vistas of Kochi's skyline.",
      imageKey: "ferry-1",
      boatIds: ["boat-kerala-pride", "boat-backwater-express"],
      schedule: generateDefaultSchedule(220),
    },
    {
      id: "route-fortkochi-mattancherry",
      name: "Fort Kochi to Mattancherry",
      departure: "Fort Kochi Pier",
      arrival: "Mattancherry Jetty",
      distanceKm: 5,
      durationMinutes: 15,
      basePrice: 30,
      frequency: "Every 20 minutes",
      description:
        "Sail between two heritage quarters of Kochi packed with colonial architecture, art cafés, and spice markets. Perfect for visitors exploring cultural landmarks in a single trip.",
      imageKey: "ferry-2",
      boatIds: ["boat-coconut-cruiser"],
      schedule: generateDefaultSchedule(160),
    },
    {
      id: "route-alappuzha-kottayam",
      name: "Alappuzha to Kottayam",
      departure: "Alappuzha Boat Jetty",
      arrival: "Kottayam Kodimatha",
      distanceKm: 35,
      durationMinutes: 90,
      basePrice: 150,
      frequency: "Every 2 hours",
      description:
        "Cruise through the famed Kuttanad backwaters on a longer inter-district service linking Alappuzha and Kottayam. Spot lush paddy fields, houseboats, and village life along the waterways.",
      imageKey: "ferry-3",
      boatIds: ["boat-arabian-queen", "boat-vembanad-voyager"],
      schedule: generateDefaultSchedule(190),
    },
    {
      id: "route-kollam-alappuzha",
      name: "Kollam to Alappuzha",
      departure: "Kollam KSWTD Jetty",
      arrival: "Alappuzha Boat Jetty",
      distanceKm: 42,
      durationMinutes: 110,
      basePrice: 200,
      frequency: "Twice daily",
      description:
        "One of Kerala's classic backwater journeys that links Kollam with Alappuzha. Ideal for leisure travellers keen on an immersive experience across lakes, canals, and rivers.",
      imageKey: "ferry-1",
      boatIds: ["boat-malabar-star"],
      schedule: generateDefaultSchedule(200),
    },
    {
      id: "route-munambam-azhikkal",
      name: "Munambam to Azhikkal",
      departure: "Munambam Ferry Point",
      arrival: "Azhikkal Terminal",
      distanceKm: 12,
      durationMinutes: 35,
      basePrice: 75,
      frequency: "Every hour",
      description:
        "Connect the fishing harbours of Munambam and Azhikkal through breezy coastal waters. Popular among locals transporting produce as well as day travellers seeking sea views.",
      imageKey: "ferry-2",
      boatIds: ["boat-kerala-pride"],
      schedule: generateDefaultSchedule(220),
    },
  ];

  seedRoutes.forEach((route) => {
    const storedRoute = {
      ...route,
      boatIds: [...new Set(route.boatIds ?? [])],
      schedule: cloneSchedule(route.schedule ?? generateDefaultSchedule()),
    };
    routes.set(route.id, storedRoute);
    storedRoute.boatIds.forEach((boatId) => linkBoatToRoute(boatId, route.id));
  });
};

seedData();

export const listRoutesDetailed = () => Array.from(routes.values()).map((route) => expandRoute(route));

export const getRouteDetailed = (id) => {
  const route = routes.get(id);
  return route ? expandRoute(route) : null;
};

export const listLocations = () => {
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

export const createRoute = (data) => {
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
    schedule: cloneSchedule(data.schedule ?? generateDefaultSchedule()),
  };
  routes.set(id, route);
  boatIds.forEach((boatId) => linkBoatToRoute(boatId, id));
  return expandRoute(route);
};

export const updateRoute = (id, updates) => {
  const route = routes.get(id);
  if (!route) {
    return null;
  }

  const next = cloneRoute(route);

  if (updates.name !== undefined) next.name = updates.name;
  if (updates.departure !== undefined) next.departure = updates.departure;
  if (updates.arrival !== undefined) next.arrival = updates.arrival;
  if (updates.distanceKm !== undefined) next.distanceKm = updates.distanceKm;
  if (updates.durationMinutes !== undefined) next.durationMinutes = updates.durationMinutes;
  if (updates.basePrice !== undefined) next.basePrice = updates.basePrice;
  if (updates.frequency !== undefined) next.frequency = updates.frequency;
  if (updates.description !== undefined) next.description = updates.description;
  if (updates.imageKey !== undefined) next.imageKey = updates.imageKey;
  if (updates.schedule !== undefined) {
    next.schedule = cloneSchedule(updates.schedule);
  }
  if (updates.boatIds !== undefined) {
    const uniqueBoatIds = [...new Set(updates.boatIds)];
    const removed = next.boatIds.filter((boatId) => !uniqueBoatIds.includes(boatId));
    const added = uniqueBoatIds.filter((boatId) => !next.boatIds.includes(boatId));
    removed.forEach((boatId) => unlinkBoatFromRoute(boatId, id));
    next.boatIds = uniqueBoatIds;
    routes.set(id, next);
    added.forEach((boatId) => linkBoatToRoute(boatId, id));
  } else {
    routes.set(id, next);
  }

  return expandRoute(routes.get(id));
};

export const updateRoutePrice = (id, basePrice) => {
  const route = routes.get(id);
  if (!route) {
    return null;
  }
  route.basePrice = basePrice;
  routes.set(id, route);
  return expandRoute(route);
};

export const deleteRoute = (id) => {
  const route = routes.get(id);
  if (!route) {
    return false;
  }
  route.boatIds.forEach((boatId) => unlinkBoatFromRoute(boatId, id));
  routes.delete(id);
  return true;
};

export const listBoatsDetailed = () => Array.from(boats.values()).map((boat) => expandBoat(boat));

export const getBoatDetailed = (id) => {
  const boat = boats.get(id);
  return boat ? expandBoat(boat) : null;
};

export const createBoat = (data) => {
  const id = randomUUID();
  const boat = {
    id,
    name: data.name,
    type: data.type,
    capacity: data.capacity,
    amenities: [...(data.amenities ?? [])],
    status: data.status ?? "operational",
    routeIds: [],
  };
  boats.set(id, boat);
  (data.routeIds ?? []).forEach((routeId) => linkBoatToRoute(id, routeId));
  return expandBoat(boats.get(id));
};

export const updateBoat = (id, updates) => {
  const boat = boats.get(id);
  if (!boat) {
    return null;
  }
  const next = cloneBoat(boat);
  if (updates.name !== undefined) next.name = updates.name;
  if (updates.type !== undefined) next.type = updates.type;
  if (updates.capacity !== undefined) next.capacity = updates.capacity;
  if (updates.amenities !== undefined) next.amenities = [...updates.amenities];
  if (updates.status !== undefined) next.status = updates.status;
  boats.set(id, next);

  if (updates.routeIds !== undefined) {
    const uniqueRouteIds = [...new Set(updates.routeIds)];
    const removed = next.routeIds.filter((routeId) => !uniqueRouteIds.includes(routeId));
    const added = uniqueRouteIds.filter((routeId) => !next.routeIds.includes(routeId));
    removed.forEach((routeId) => unlinkBoatFromRoute(id, routeId));
    next.routeIds = uniqueRouteIds;
    boats.set(id, next);
    added.forEach((routeId) => linkBoatToRoute(id, routeId));
  }

  return expandBoat(boats.get(id));
};

export const deleteBoat = (id) => {
  const boat = boats.get(id);
  if (!boat) {
    return false;
  }
  boat.routeIds.forEach((routeId) => unlinkBoatFromRoute(id, routeId));
  boats.delete(id);
  return true;
};

export const searchAvailability = ({ from, to, date, passengers }) => {
  const normalizedFrom = from.trim().toLowerCase();
  const normalizedTo = to.trim().toLowerCase();

  return Array.from(routes.values())
    .filter(
      (route) =>
        route.departure.trim().toLowerCase() === normalizedFrom &&
        route.arrival.trim().toLowerCase() === normalizedTo,
    )
    .map((route) => {
      const detailedRoute = expandRoute(route);
      return {
        route: detailedRoute,
        options: detailedRoute.schedule.map((slot) => ({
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

export const recordPayment = (payment) => {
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
  payments.push(entry);
  return entry;
};

export const listPayments = () => [...payments];
