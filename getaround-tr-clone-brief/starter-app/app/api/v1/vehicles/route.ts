import { NextResponse } from "next/server";
import { appendAuditLog, getAdminStore, getManagedVehicle } from "../../../../lib/admin-store";
import { z } from "zod";

const submitListingSchema = z.object({
  make: z.string().min(2),
  model: z.string().min(1),
  year: z.number().int().min(2000).max(2027),
  plate: z.string().min(4),
  color: z.string().min(2),
  category: z.string(),
  seats: z.number().int().min(1).max(9),
  doors: z.number().int().min(2).max(5),
  fuel: z.string(),
  transmission: z.string(),
  mileage: z.number().int().min(0),
  vin: z.string().optional(),
  description: z.string().min(20),
  equipment: z.array(z.string()).optional(),
  rules: z.object({ smoking: z.boolean(), pets: z.boolean(), abroad: z.boolean() }),
  photos: z.array(z.object({
    id: z.string(),
    type: z.string(),
    url: z.string(),
    mimeType: z.string(),
    required: z.boolean(),
    uploadedAt: z.string(),
  })),
  hourlyPrice: z.number().int().positive(),
  dailyPrice: z.number().int().positive(),
  deposit: z.number().int().positive(),
  includedKmPerDay: z.number().int().positive(),
  currency: z.string(),
  city: z.string().min(2),
  district: z.string().min(2),
  address: z.string().min(5),
  accessMode: z.enum(["CONNECT", "KEY_EXCHANGE"]),
  pickupInstructions: z.string().optional(),
  documents: z.array(z.object({
    id: z.string(),
    type: z.string(),
    url: z.string(),
    mimeType: z.string(),
    verified: z.boolean(),
    uploadedAt: z.string(),
  })),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON" } },
      { status: 400 },
    );
  }

  const parsed = submitListingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_LISTING", issues: parsed.error.flatten() } },
      { status: 422 },
    );
  }

  const data = parsed.data;
  const store = getAdminStore();

  const vehicleRecord = {
    ...data,
    id: `veh_${crypto.randomUUID().slice(0, 8)}`,
    moderationStatus: "IN_REVIEW" as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.vehicles.push(vehicleRecord as never);
  appendAuditLog("VEHICLE_LISTING_SUBMITTED", vehicleRecord.id, `${data.make} ${data.model} · ${data.city}, ${data.district}`);

  return NextResponse.json(
    { data: { id: vehicleRecord.id, status: "IN_REVIEW", message: "Listing submitted for review" } },
    { status: 201 },
  );
}

export async function GET() {
  const store = getAdminStore();
  return NextResponse.json({
    data: store.vehicles,
    meta: { provider: "mock" },
  });
}