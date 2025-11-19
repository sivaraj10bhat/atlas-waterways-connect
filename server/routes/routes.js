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
} from "../data/index.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await listRoutesDetailed();
    res.json(data);
  } catch (e) { next(e); }
});

router.get("/locations", async (req, res, next) => {
  try {
    const data = await listLocations();
    res.json(data);
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const route = await getRouteDetailed(req.params.id);
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    return res.json(route);
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  const parsed = routeInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid route payload", issues: parsed.error.issues });
  }
  try {
    const created = await createRoute(parsed.data);
    return res.status(201).json(created);
  } catch (e) { next(e); }
});

router.patch("/:id", async (req, res, next) => {
  const parsed = routeUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid route payload", issues: parsed.error.issues });
  }
  try {
    const updated = await updateRoute(req.params.id, parsed.data);
    if (!updated) {
      return res.status(404).json({ message: "Route not found" });
    }
    return res.json(updated);
  } catch (e) { next(e); }
});

router.patch("/:id/price", async (req, res, next) => {
  const parsed = routePriceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid price payload", issues: parsed.error.issues });
  }
  try {
    const updated = await updateRoutePrice(req.params.id, parsed.data.basePrice);
    if (!updated) {
      return res.status(404).json({ message: "Route not found" });
    }
    return res.json(updated);
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const removed = await deleteRoute(req.params.id);
    if (!removed) {
      return res.status(404).json({ message: "Route not found" });
    }
    return res.status(204).send();
  } catch (e) { next(e); }
});

export default router;
