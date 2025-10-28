import db from "../database/connection.js";
import { getRouteDetailed } from "./route.model.js";

export function searchAvailability({ from, to, date, passengers }) {
  const normalizedFrom = from.trim().toLowerCase();
  const normalizedTo = to.trim().toLowerCase();

  const routes = db.prepare(`
    SELECT id
    FROM routes
    WHERE LOWER(TRIM(departure)) = ? AND LOWER(TRIM(arrival)) = ?
  `).all(normalizedFrom, normalizedTo);

  return routes.map((route) => {
    const detailedRoute = getRouteDetailed(route.id);
    if (!detailedRoute) return null;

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
  }).filter(Boolean);
}
