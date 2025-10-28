import { Router } from "express";

import { searchQuerySchema } from "../utils/validators.js";
import { searchAvailability } from "../models/search.model.js";

const router = Router();

router.post("/", (req, res) => {
  const parsed = searchQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid search payload", issues: parsed.error.issues });
  }

  const results = searchAvailability(parsed.data);
  return res.json({ results });
});

export default router;
