import { z } from "zod";

export const idSchema = z.string().min(1, "ID is required");

const scheduleSlotSchema = z.object({
  time: z.string().min(1, "Schedule time is required"),
  availableSeats: z.coerce.number({ invalid_type_error: "Available seats must be a number" }).int().nonnegative(),
});

export const routeInputSchema = z.object({
  name: z.string().min(1, "Route name is required"),
  departure: z.string().min(1, "Departure location is required"),
  arrival: z.string().min(1, "Arrival location is required"),
  distanceKm: z.coerce.number({ invalid_type_error: "Distance must be a number" }).positive(),
  durationMinutes: z.coerce.number({ invalid_type_error: "Duration must be a number" }).positive(),
  basePrice: z.coerce.number({ invalid_type_error: "Price must be a number" }).nonnegative(),
  frequency: z.string().min(1, "Frequency is required"),
  description: z.string().min(1, "Description is required"),
  imageKey: z.string().min(1).optional(),
  boatIds: z.array(idSchema).optional(),
  schedule: z.array(scheduleSlotSchema).optional(),
});

export const routeUpdateSchema = routeInputSchema.partial();

export const routePriceSchema = z.object({
  basePrice: z.coerce.number({ invalid_type_error: "Price must be a number" }).nonnegative(),
});

export const boatInputSchema = z.object({
  name: z.string().min(1, "Boat name is required"),
  type: z.string().min(1, "Boat type is required"),
  capacity: z.coerce.number({ invalid_type_error: "Capacity must be a number" }).int().positive(),
  amenities: z.array(z.string().min(1)).default([]),
  status: z.enum(["operational", "maintenance", "out_of_service"]).default("operational"),
  routeIds: z.array(idSchema).optional(),
});

export const boatUpdateSchema = boatInputSchema.partial();

const paymentBaseSchema = z.object({
  amount: z.coerce.number({ invalid_type_error: "Amount must be a number" }).positive(),
  method: z.enum(["card", "upi"]),
  bookingReference: z.string().min(1, "Booking reference is required"),
  customerName: z.string().min(1, "Customer name is required"),
  routeId: idSchema,
  card: z
    .object({
      name: z.string().min(1, "Name on card is required"),
      number: z.string().regex(/^4\d{15}$/, "Card number must be 16 digits and start with 4 (Visa)"),
      expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Expiry must be in MM/YY format"),
      cvv: z.string().regex(/^\d{3}$/, "CVV must be 3 digits"),
    })
    .optional(),
  upi: z
    .object({
      id: z.string().min(1, "UPI ID is required"),
    })
    .optional(),
});

export const paymentSchema = paymentBaseSchema.superRefine((data, ctx) => {
  if (data.method === "card" && !data.card) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["card"], message: "Card details are required for card payments" });
  }
  if (data.method === "upi" && !data.upi) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["upi"], message: "UPI details are required for UPI payments" });
  }
  if (data.method === "card" && data.upi) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["upi"], message: "UPI details should not be provided for card payments" });
  }
  if (data.method === "upi" && data.card) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["card"], message: "Card details should not be provided for UPI payments" });
  }
});

export const searchQuerySchema = z.object({
  from: z.string().min(1, "Departure location is required"),
  to: z.string().min(1, "Arrival location is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  passengers: z.coerce.number({ invalid_type_error: "Passengers must be a number" }).int().positive(),
});
