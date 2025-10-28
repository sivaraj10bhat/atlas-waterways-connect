import db from "./connection.js";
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

export function seedDatabase() {
  // Check if already seeded by looking for existing ferries
  const existingFerries = db.prepare("SELECT COUNT(*) as count FROM ferries").get();
  if (existingFerries.count > 0) {
    return; // Already seeded
  }

  // Insert ferries
  const seedFerries = [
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

  const insertFerry = db.prepare(`
    INSERT INTO ferries (id, name, type, capacity, amenities, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  seedFerries.forEach((ferry) => {
    insertFerry.run(
      ferry.id,
      ferry.name,
      ferry.type,
      ferry.capacity,
      JSON.stringify(ferry.amenities),
      ferry.status,
    );
  });

  // Insert routes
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
      ferryIds: ["boat-kerala-pride", "boat-backwater-express"],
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
      ferryIds: ["boat-coconut-cruiser"],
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
      ferryIds: ["boat-arabian-queen", "boat-vembanad-voyager"],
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
      ferryIds: ["boat-malabar-star"],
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
      ferryIds: ["boat-kerala-pride"],
    },
  ];

  const insertRoute = db.prepare(`
    INSERT INTO routes (id, name, departure, arrival, distance_km, duration_minutes, base_price, frequency, description, image_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSchedule = db.prepare(`
    INSERT INTO route_schedules (id, route_id, time, available_seats)
    VALUES (?, ?, ?, ?)
  `);

  const linkFerryRoute = db.prepare(`
    INSERT INTO ferry_routes (ferry_id, route_id)
    VALUES (?, ?)
  `);

  seedRoutes.forEach((route) => {
    insertRoute.run(
      route.id,
      route.name,
      route.departure,
      route.arrival,
      route.distanceKm,
      route.durationMinutes,
      route.basePrice,
      route.frequency,
      route.description,
      route.imageKey,
    );

    // Insert schedules for this route
    const capacity = seedFerries.find((f) => route.ferryIds.includes(f.id))?.capacity || 160;
    const schedule = generateDefaultSchedule(capacity);
    schedule.forEach((slot) => {
      insertSchedule.run(randomUUID(), route.id, slot.time, slot.availableSeats);
    });

    // Link ferries to route
    route.ferryIds.forEach((ferryId) => {
      linkFerryRoute.run(ferryId, route.id);
    });
  });
}
