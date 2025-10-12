export class ApiError extends Error {
  status: number;
  issues?: unknown;

  constructor(message: string, status: number, issues?: unknown) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

import { mockFetchRoutes, mockFetchRouteById, mockFetchLocations, mockSearchAvailability, mockSubmitPayment } from "./mock";

const API_BASE = "/api";
const OVERRIDE_BASE = import.meta.env.VITE_API_URL ?? "";

const defaultHeaders: HeadersInit = {
  "Content-Type": "application/json",
};

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const candidates: string[] = [];
  // If OVERRIDE_BASE is configured, use it only when it's not a localhost address when running in a remote browser preview.
  const isLocalOverride = OVERRIDE_BASE && /localhost|127\.0\.0\.1/.test(OVERRIDE_BASE);
  const runningRemotely = typeof window !== "undefined" && !/localhost|127\.0\.0\.1/.test(window.location.hostname);

  if (OVERRIDE_BASE && !(isLocalOverride && runningRemotely)) {
    candidates.push(`${OVERRIDE_BASE.replace(/\/+$/, "")}${path}`);
  }

  // relative path (letting browser/proxy handle it)
  candidates.push(`${API_BASE}${path}`);

  // absolute origin + api
  if (typeof window !== "undefined" && window.location) {
    candidates.push(`${window.location.origin.replace(/\/+$/, "")}${API_BASE}${path}`);
  }

  // local dev fallback
  candidates.push(`http://localhost:4000${path}`);

  let lastErr: any = null;
  for (const url of candidates) {
    try {
      const response = await fetch(url, {
        ...init,
        headers: init?.body ? { ...defaultHeaders, ...init?.headers } : init?.headers,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = data?.message ?? `Request failed with status ${response.status}`;
        throw new ApiError(message, response.status, data?.issues);
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } catch (err) {
      lastErr = err;
      // try next candidate
    }
  }

  // If here, all attempts failed
  const attempted = candidates.join(", ");
  throw new ApiError(`Network error: could not reach API. Attempts: ${attempted}. Last error: ${String(lastErr)}`, 0, { error: String(lastErr) });
}

export interface ScheduleSlot {
  time: string;
  availableSeats: number;
}

export interface BoatSummary {
  id: string;
  name: string;
}

export interface Boat {
  id: string;
  name: string;
  type: string;
  capacity: number;
  amenities: string[];
  status: "operational" | "maintenance" | "out_of_service";
  routeIds: string[];
  routes: Array<{
    id: string;
    name: string;
    departure: string;
    arrival: string;
    basePrice: number;
  }>;
}

export interface Route {
  id: string;
  name: string;
  departure: string;
  arrival: string;
  distanceKm: number;
  durationMinutes: number;
  basePrice: number;
  frequency: string;
  description: string;
  imageKey: string;
  boatIds: string[];
  schedule: ScheduleSlot[];
  boats: Boat[];
}

export interface LocationResponse {
  departures: string[];
  arrivals: string[];
  all: string[];
}

export interface CreateRoutePayload {
  name: string;
  departure: string;
  arrival: string;
  distanceKm: number;
  durationMinutes: number;
  basePrice: number;
  frequency: string;
  description: string;
  imageKey?: string;
  boatIds?: string[];
  schedule?: ScheduleSlot[];
}

export type UpdateRoutePayload = Partial<CreateRoutePayload>;

export interface CreateBoatPayload {
  name: string;
  type: string;
  capacity: number;
  amenities?: string[];
  status?: "operational" | "maintenance" | "out_of_service";
  routeIds?: string[];
}

export type UpdateBoatPayload = Partial<CreateBoatPayload>;

export interface SearchOption {
  optionId: string;
  time: string;
  availableSeats: number;
  pricePerPassenger: number;
  totalPrice: number;
  boats: BoatSummary[];
  date: string;
}

export interface SearchResult {
  route: Route;
  options: SearchOption[];
}

export interface SearchPayload {
  from: string;
  to: string;
  date: string;
  passengers: number;
}

export type SearchResponse = { results: SearchResult[] };

export interface PaymentPayload {
  amount: number;
  method: "card" | "upi";
  bookingReference: string;
  customerName: string;
  routeId: string;
  card?: {
    name: string;
    number: string;
    expiry: string;
    cvv: string;
  };
  upi?: {
    id: string;
  };
}

export interface PaymentResponse {
  id: string;
  status: string;
  amount: number;
  method: "card" | "upi";
  bookingReference: string;
  customerName: string;
  routeId: string;
  processedAt: string;
  cardLast4: string | null;
  upiId: string | null;
  message: string;
}

export const fetchRoutes = async (): Promise<Route[]> => {
  try {
    return await apiFetch<Route[]>('/routes');
  } catch (err: any) {
    return mockFetchRoutes();
  }
};

export const fetchRouteById = async (id: string): Promise<Route> => {
  try {
    return await apiFetch<Route>(`/routes/${id}`);
  } catch (err: any) {
    const r = await mockFetchRouteById(id);
    if (r) return r;
    throw err;
  }
};

export const fetchLocations = async (): Promise<LocationResponse> => {
  try {
    return await apiFetch<LocationResponse>('/routes/locations');
  } catch (err: any) {
    return mockFetchLocations();
  }
};

export const createRouteApi = (payload: CreateRoutePayload) =>
  apiFetch<Route>('/routes', { method: 'POST', body: JSON.stringify(payload) });

export const updateRouteApi = (id: string, payload: UpdateRoutePayload) =>
  apiFetch<Route>(`/routes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

export const updateRoutePriceApi = (id: string, basePrice: number) =>
  apiFetch<Route>(`/routes/${id}/price`, { method: 'PATCH', body: JSON.stringify({ basePrice }) });

export const fetchBoats = async (): Promise<Boat[]> => {
  try {
    return await apiFetch<Boat[]>('/boats');
  } catch (err: any) {
    const routes = await mockFetchRoutes();
    return routes.flatMap((r) => r.boats ?? []);
  }
};

export const createBoatApi = (payload: CreateBoatPayload) =>
  apiFetch<Boat>('/boats', { method: 'POST', body: JSON.stringify(payload) });

export const updateBoatApi = (id: string, payload: UpdateBoatPayload) =>
  apiFetch<Boat>(`/boats/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

export const deleteBoatApi = (id: string) => apiFetch<void>(`/boats/${id}`, { method: 'DELETE' });
export const deleteRouteApi = (id: string) => apiFetch<void>(`/routes/${id}`, { method: 'DELETE' });

export const searchAvailabilityApi = async (payload: SearchPayload) => {
  try {
    const res = await apiFetch<SearchResponse>('/search', { method: 'POST', body: JSON.stringify(payload) });
    return res.results;
  } catch (err: any) {
    const res = await mockSearchAvailability(payload);
    return res.results;
  }
};

export const submitPaymentApi = async (payload: PaymentPayload) => {
  try {
    return await apiFetch<PaymentResponse>('/payments', { method: 'POST', body: JSON.stringify(payload) });
  } catch (err: any) {
    return mockSubmitPayment(payload);
  }
};
