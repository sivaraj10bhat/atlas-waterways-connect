import { Router } from "express";

import { boatInputSchema, boatUpdateSchema } from "../utils/validators.js";
import {
  listBoatsDetailed,
  getBoatDetailed,
  createBoat,
  updateBoat,
  deleteBoat,
} from "../data/index.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await listBoatsDetailed();
    res.json(data);
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const boat = await getBoatDetailed(req.params.id);
    if (!boat) {
      return res.status(404).json({ message: "Boat not found" });
    }
    return res.json(boat);
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  const parsed = boatInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid boat payload", issues: parsed.error.issues });
  }
  try {
    const created = await createBoat(parsed.data);
    return res.status(201).json(created);
  } catch (e) { next(e); }
});

router.patch("/:id", async (req, res, next) => {
  const parsed = boatUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid boat payload", issues: parsed.error.issues });
  }
  try {
    const updated = await updateBoat(req.params.id, parsed.data);
    if (!updated) {
      return res.status(404).json({ message: "Boat not found" });
    }
    return res.json(updated);
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const removed = await deleteBoat(req.params.id);
    if (!removed) {
      return res.status(404).json({ message: "Boat not found" });
    }
    return res.status(204).send();
  } catch (e) { next(e); }
});

export default router;
