import { Router } from "express";

import {
  routeInputSchema,
  routeUpdateSchema,
  routePriceSchema,
} from "../utils/validators.js";
import {
  listRoutesDetailed,
  getRouteDetailed,
  createRoute,
  updateRoute,
  updateRoutePrice,
  deleteRoute,
  listLocations,
} from "../models/route.model.js";

const router = Router();

router.get("/", (req, res) => {
  res.json(listRoutesDetailed());
});

router.get("/locations", (req, res) => {
  res.json(listLocations());
});

router.get("/:id", (req, res) => {
  const route = getRouteDetailed(req.params.id);
  if (!route) {
    return res.status(404).json({ message: "Route not found" });
  }
  return res.json(route);
});

router.post("/", (req, res) => {
  const parsed = routeInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid route payload", issues: parsed.error.issues });
  }
  const created = createRoute(parsed.data);
  return res.status(201).json(created);
});

router.patch("/:id", (req, res) => {
  const parsed = routeUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid route payload", issues: parsed.error.issues });
  }
  const updated = updateRoute(req.params.id, parsed.data);
  if (!updated) {
    return res.status(404).json({ message: "Route not found" });
  }
  return res.json(updated);
});

router.patch("/:id/price", (req, res) => {
  const parsed = routePriceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid price payload", issues: parsed.error.issues });
  }
  const updated = updateRoutePrice(req.params.id, parsed.data.basePrice);
  if (!updated) {
    return res.status(404).json({ message: "Route not found" });
  }
  return res.json(updated);
});

router.delete("/:id", (req, res) => {
  const removed = deleteRoute(req.params.id);
  if (!removed) {
    return res.status(404).json({ message: "Route not found" });
  }
  return res.status(204).send();
});

export default router;
