import { Router } from "express";

import { paymentSchema } from "../utils/validators.js";
import { getRouteDetailed } from "../models/route.model.js";
import { recordPayment } from "../models/payment.model.js";

const router = Router();

router.post("/", (req, res) => {
  const parsed = paymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid payment payload", issues: parsed.error.issues });
  }

  const route = getRouteDetailed(parsed.data.routeId);
  if (!route) {
    return res.status(404).json({ message: "Route not found" });
  }

  const recorded = recordPayment(parsed.data);
  return res.status(201).json({
    id: recorded.id,
    status: recorded.status,
    amount: recorded.amount,
    method: recorded.method,
    bookingReference: recorded.bookingReference,
    customerName: recorded.customerName,
    routeId: recorded.routeId,
    processedAt: recorded.createdAt,
    cardLast4: recorded.cardLast4,
    upiId: recorded.upiId,
    message: "Payment processed successfully",
  });
});

export default router;
