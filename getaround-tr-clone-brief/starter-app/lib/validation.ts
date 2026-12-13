import { z } from "zod";

export const vehicleSearchSchema = z
  .object({
    location: z.string().trim().min(2).max(120),
    pickupDate: z.coerce.date(),
    returnDate: z.coerce.date(),
    category: z.string().optional(),
  })
  .refine((v) => v.returnDate > v.pickupDate, {
    message: "Return must be after pick-up",
    path: ["returnDate"],
  });

export const bookingSchema = z
  .object({
    vehicleId: z.string().min(1),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    protectionPlan: z.enum(["STANDARD", "PLUS", "PREMIUM"]),
    additionalDriver: z.boolean().default(false),
    extraMileageKm: z.number().int().min(0).max(5000).default(0),
    promoCode: z.string().trim().max(32).optional(),
    driverName: z.string().trim().min(2).max(120).optional(),
    idempotencyKey: z.string().uuid(),
  })
  .refine((v) => v.endsAt > v.startsAt, {
    message: "Booking end must be after start",
  });

export const paymentRequestSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.number().int().positive(),
  currency: z.literal("TRY").default("TRY"),
});

export const verificationRequestSchema = z.object({
  documentType: z.enum(["DRIVING_LICENSE", "IDENTITY_CARD"]),
  licenceNumber: z.string().trim().min(4).max(32).optional(),
});

export const ownerVehicleDraftSchema = z.object({
  make: z.string().trim().min(2, "Enter vehicle make"),
  model: z.string().trim().min(1, "Enter vehicle model"),
  year: z.coerce.number().int().min(2000).max(2027),
  plate: z.string().trim().min(4, "Enter a valid plate"),
  city: z.string().trim().min(2, "Enter city"),
  district: z.string().trim().min(2, "Enter district"),
});
