import { NextResponse } from "next/server";
import { calculateBookingQuote } from "../../../../lib/pricing";
import { bookingSchema } from "../../../../lib/validation";
import { getVehicle } from "../../../../lib/vehicles";

type StoredBooking = {
  id: string;
  status: "PENDING" | "CONFIRMED";
  vehicleId: string;
  startsAt: Date;
  endsAt: Date;
  protectionPlan: "STANDARD" | "PLUS" | "PREMIUM";
  additionalDriver: boolean;
  idempotencyKey: string;
  quote: ReturnType<typeof calculateBookingQuote>;
};

const bookingIdempotencyStore = new Map<string, StoredBooking>();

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

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_BOOKING", issues: parsed.error.flatten() } },
      { status: 422 },
    );
  }

  const existing = bookingIdempotencyStore.get(parsed.data.idempotencyKey);
  if (existing) {
    return NextResponse.json(
      {
        data: existing,
        meta: { paymentProvider: "mock", verificationProvider: "mock", idempotentReplay: true },
      },
      { status: 200 },
    );
  }

  const vehicle = getVehicle(parsed.data.vehicleId);
  if (!vehicle) {
    return NextResponse.json(
      { error: { code: "VEHICLE_NOT_FOUND", message: "Vehicle not found" } },
      { status: 404 },
    );
  }

  const quote = calculateBookingQuote({
    vehicle,
    startsAt: parsed.data.startsAt,
    endsAt: parsed.data.endsAt,
    protectionPlan: parsed.data.protectionPlan,
    additionalDriver: parsed.data.additionalDriver,
  });

  const booking: StoredBooking = {
    id: `bk_${parsed.data.idempotencyKey.slice(0, 8)}`,
    status: vehicle.instantBook ? "CONFIRMED" : "PENDING",
    ...parsed.data,
    quote,
  };
  bookingIdempotencyStore.set(parsed.data.idempotencyKey, booking);

  return NextResponse.json(
    {
      data: booking,
      meta: { paymentProvider: "mock", verificationProvider: "mock" },
    },
    { status: 201 },
  );
}
