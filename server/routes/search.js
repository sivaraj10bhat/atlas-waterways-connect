import { Router } from "express";

import { searchQuerySchema } from "../utils/validators.js";
import { searchAvailability } from "../data/index.js";

const router = Router();

router.post("/", async (req, res, next) => {
  const parsed = searchQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid search payload", issues: parsed.error.issues });
  }

  try {
    const results = await searchAvailability(parsed.data);
    return res.json({ results });
  } catch (e) { next(e); }
});

export default router;
