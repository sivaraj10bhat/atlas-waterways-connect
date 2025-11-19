import fs from 'fs';
import path from 'path';
import { initDatabase } from './init.js';
import dbAdapter from './db.js';
import * as store from '../data/store.js';

async function migrate() {
  console.log('Initializing DB...');
  initDatabase();
  // migrate routes
  const routes = Array.from(store.listRoutesDetailed());
  for (const r of routes) {
    try {
      await dbAdapter.createRoute({
        route_id: r.id,
        departure_port: r.departure,
        arrival_port: r.arrival,
        distance_km: r.distanceKm,
        duration_minutes: r.durationMinutes,
        base_fare: r.basePrice,
        status: 'active',
      });
    } catch (err) {
      console.warn('Failed to migrate route', r.id, err.message);
    }
  }

  // migrate boats
  const boats = Array.from(store.listBoatsDetailed());
  for (const b of boats) {
    try {
      await dbAdapter.createBoat({ ferry_id: b.id, name: b.name, ferry_number: b.name, capacity: b.capacity, total_capacity: b.capacity, availableSeats: b.capacity, status: b.status });
    } catch (err) {
      console.warn('Failed to migrate boat', b.id, err.message);
    }
  }

  // payments/bookings migration limited: store may have payments array
  try {
    const payments = store.listPayments();
    for (const p of payments) {
      await dbAdapter.recordPayment({ id: p.id, bookingId: p.bookingReference ?? p.bookingReference, userId: null, amount: p.amount, method: p.method, status: p.status, transactionId: null });
    }
  } catch (err) {
    console.warn('No payments migrated', err.message);
  }

  console.log('Migration completed');
}

import { fileURLToPath } from 'url';
if (fileURLToPath(import.meta.url) === process.argv[1]) {
  migrate().catch((err) => { console.error(err); process.exit(1); });
}

export default migrate;
