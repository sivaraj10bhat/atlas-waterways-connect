import type { Route, LocationResponse, SearchPayload, SearchResponse, PaymentPayload, PaymentResponse } from "./api";

const SAMPLE_ROUTES: Route[] = [
  {
    id: "route-ernakulam-vypeen",
    name: "Ernakulam to Vypeen",
    departure: "Ernakulam Main Jetty",
    arrival: "Vypeen Ferry Terminal",
    distanceKm: 8,
    durationMinutes: 25,
    basePrice: 50,
    frequency: "Every 30 minutes",
    description: "Experience the bustling harbour views while crossing from mainland Ernakulam to the island of Vypeen.",
    imageKey: "ferry-1",
    boatIds: ["boat-kerala-pride"],
    schedule: [
      { time: "08:00 AM", availableSeats: 50 },
      { time: "10:00 AM", availableSeats: 60 },
    ],
    boats: [
      {
        id: "boat-kerala-pride",
        name: "MV Kerala Pride",
        type: "Standard",
        capacity: 220,
        amenities: ["AC Cabin", "Restrooms"],
        status: "operational",
        routeIds: ["route-ernakulam-vypeen"],
        routes: [],
      },
    ],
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
    description: "Sail between two heritage quarters of Kochi.",
    imageKey: "ferry-2",
    boatIds: ["boat-coconut-cruiser"],
    schedule: [{ time: "09:00 AM", availableSeats: 40 }],
    boats: [
      {
        id: "boat-coconut-cruiser",
        name: "MV Coconut Cruiser",
        type: "Standard",
        capacity: 160,
        amenities: ["Restrooms"],
        status: "operational",
        routeIds: ["route-fortkochi-mattancherry"],
        routes: [],
      },
    ],
  },
];

export const mockFetchRoutes = async (): Promise<Route[]> => {
  return SAMPLE_ROUTES;
};

export const mockFetchRouteById = async (id: string): Promise<Route | null> => {
  return SAMPLE_ROUTES.find((r) => r.id === id) ?? null;
};

export const mockFetchLocations = async (): Promise<LocationResponse> => {
  const departures = Array.from(new Set(SAMPLE_ROUTES.map((r) => r.departure))).sort();
  const arrivals = Array.from(new Set(SAMPLE_ROUTES.map((r) => r.arrival))).sort();
  return { departures, arrivals, all: Array.from(new Set([...departures, ...arrivals])).sort() };
};

export const mockSearchAvailability = async (payload: SearchPayload): Promise<SearchResponse> => {
  const results = SAMPLE_ROUTES.filter(
    (r) => r.departure.toLowerCase() === payload.from.toLowerCase() && r.arrival.toLowerCase() === payload.to.toLowerCase(),
  ).map((route) => ({
    route,
    options: route.schedule.map((slot, idx) => ({
      optionId: `${route.id}-${idx}`,
      time: slot.time,
      availableSeats: slot.availableSeats,
      pricePerPassenger: route.basePrice,
      totalPrice: route.basePrice * payload.passengers,
      boats: route.boats.map((b) => ({ id: b.id, name: b.name })),
      date: payload.date,
    })),
  }));
  return { results };
};

export const mockSubmitPayment = async (payload: PaymentPayload): Promise<PaymentResponse> => {
  const id = `mock-${Date.now()}`;
  const cardLast4 = payload.card ? payload.card.number.slice(-4) : null;
  const upiId = payload.upi ? payload.upi.id : null;
  return {
    id,
    status: "success",
    amount: payload.amount,
    method: payload.method,
    bookingReference: payload.bookingReference,
    customerName: payload.customerName,
    routeId: payload.routeId,
    processedAt: new Date().toISOString(),
    cardLast4,
    upiId,
    message: "Payment processed (mock)",
  };
};
