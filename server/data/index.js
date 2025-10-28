import * as memory from "./store.js";
import * as supabaseDb from "./supabase-db.js";
import * as localDb from "./local-db.js";
import * as sqliteDb from "../database/db.js";

const backend = (process.env.DATA_BACKEND || "").toLowerCase();

// Wrap sync memory functions to async to have a consistent async API
const wrap = (fn) => async (...args) => Promise.resolve(fn(...args));

const memoryAsync = {
  listRoutesDetailed: wrap(memory.listRoutesDetailed),
  getRouteDetailed: wrap(memory.getRouteDetailed),
  createRoute: wrap(memory.createRoute),
  updateRoute: wrap(memory.updateRoute),
  updateRoutePrice: wrap(memory.updateRoutePrice),
  deleteRoute: wrap(memory.deleteRoute),
  listLocations: wrap(memory.listLocations),
  listBoatsDetailed: wrap(memory.listBoatsDetailed),
  getBoatDetailed: wrap(memory.getBoatDetailed),
  createBoat: wrap(memory.createBoat),
  updateBoat: wrap(memory.updateBoat),
  deleteBoat: wrap(memory.deleteBoat),
  searchAvailability: wrap(memory.searchAvailability),
  recordPayment: wrap(memory.recordPayment),
  listPayments: wrap(memory.listPayments),
};

let impl;
if (backend === "supabase") {
  impl = supabaseDb;
} else if (backend === "local") {
  impl = localDb;
} else if (backend === "sqlite") {
  impl = sqliteDb;
} else {
  impl = memoryAsync;
}

export const listRoutesDetailed = impl.listRoutesDetailed;
export const getRouteDetailed = impl.getRouteDetailed;
export const createRoute = impl.createRoute;
export const updateRoute = impl.updateRoute;
export const updateRoutePrice = impl.updateRoutePrice;
export const deleteRoute = impl.deleteRoute;
export const listLocations = impl.listLocations;
export const listBoatsDetailed = impl.listBoatsDetailed;
export const getBoatDetailed = impl.getBoatDetailed;
export const createBoat = impl.createBoat;
export const updateBoat = impl.updateBoat;
export const deleteBoat = impl.deleteBoat;
export const searchAvailability = impl.searchAvailability;
export const recordPayment = impl.recordPayment;
export const listPayments = impl.listPayments;
