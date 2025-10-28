import { Router } from "express";

import { boatInputSchema, boatUpdateSchema } from "../utils/validators.js";
import {
  listBoatsDetailed,
  getBoatDetailed,
  createBoat,
  updateBoat,
  deleteBoat,
} from "../models/boat.model.js";

const router = Router();

router.get("/", (req, res) => {
  res.json(listBoatsDetailed());
});

router.get("/:id", (req, res) => {
  const boat = getBoatDetailed(req.params.id);
  if (!boat) {
    return res.status(404).json({ message: "Boat not found" });
  }
  return res.json(boat);
});

router.post("/", (req, res) => {
  const parsed = boatInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid boat payload", issues: parsed.error.issues });
  }
  const created = createBoat(parsed.data);
  return res.status(201).json(created);
});

router.patch("/:id", (req, res) => {
  const parsed = boatUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid boat payload", issues: parsed.error.issues });
  }
  const updated = updateBoat(req.params.id, parsed.data);
  if (!updated) {
    return res.status(404).json({ message: "Boat not found" });
  }
  return res.json(updated);
});

router.delete("/:id", (req, res) => {
  const removed = deleteBoat(req.params.id);
  if (!removed) {
    return res.status(404).json({ message: "Boat not found" });
  }
  return res.status(204).send();
});

export default router;
