import { NextResponse } from "next/server";
import {
  appendAuditLog,
  getAdminStore,
  getManagedVehicle,
  resolvePromoDiscount,
} from "../../../../lib/admin-store";
import { calculateBookingQuote } from "../../../../lib/pricing";
import { bookingSchema } from "../../../../lib/validation";

type StoredBooking = {
  id: string;
  status: "PENDING" | "CONFIRMED";
  vehicleId: string;
  startsAt: Date;
  endsAt: Date;
  protectionPlan: "STANDARD" | "PLUS" | "PREMIUM";
  additionalDriver: boolean;
  extraMileageKm: number;
  promoCode?: string;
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

  const vehicle = getManagedVehicle(parsed.data.vehicleId);
  if (!vehicle || vehicle.moderationStatus !== "ACTIVE") {
    return NextResponse.json(
      { error: { code: "VEHICLE_NOT_FOUND", message: "Vehicle not found or unavailable" } },
      { status: 404 },
    );
  }

  const baseQuote = calculateBookingQuote({
    vehicle,
    startsAt: parsed.data.startsAt,
    endsAt: parsed.data.endsAt,
    protectionPlan: parsed.data.protectionPlan,
    additionalDriver: parsed.data.additionalDriver,
    extraMileageKm: parsed.data.extraMileageKm,
  });

  const promoResolution = resolvePromoDiscount(parsed.data.promoCode, baseQuote.totalAmount);
  const quote = calculateBookingQuote({
    vehicle,
    startsAt: parsed.data.startsAt,
    endsAt: parsed.data.endsAt,
    protectionPlan: parsed.data.protectionPlan,
    additionalDriver: parsed.data.additionalDriver,
    extraMileageKm: parsed.data.extraMileageKm,
    promoDiscountAmount: promoResolution.discountAmount,
  });

  const bookingId = `bk_${parsed.data.idempotencyKey.slice(0, 8)}`;
  const status = vehicle.instantBook ? "CONFIRMED" : "PENDING";

  const booking: StoredBooking = {
    id: bookingId,
    status,
    vehicleId: parsed.data.vehicleId,
    startsAt: parsed.data.startsAt,
    endsAt: parsed.data.endsAt,
    protectionPlan: parsed.data.protectionPlan,
    additionalDriver: parsed.data.additionalDriver,
    extraMileageKm: parsed.data.extraMileageKm,
    promoCode: promoResolution.valid ? promoResolution.promo?.code : undefined,
    idempotencyKey: parsed.data.idempotencyKey,
    quote,
  };
  bookingIdempotencyStore.set(parsed.data.idempotencyKey, booking);

  const store = getAdminStore();
  store.bookings.unshift({
    id: bookingId,
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    driverName: parsed.data.driverName || "Rentova Driver",
    startsAt: parsed.data.startsAt.toISOString(),
    endsAt: parsed.data.endsAt.toISOString(),
    protectionPlan: parsed.data.protectionPlan,
    extraMileageKm: parsed.data.extraMileageKm,
    promoCode: booking.promoCode,
    totalAmount: quote.totalAmount,
    depositAmount: vehicle.deposit,
    status,
    createdAt: new Date().toISOString(),
  });
  appendAuditLog("BOOKING_CREATED", bookingId, `${vehicle.name} · ${quote.totalAmount} TRY`);

  return NextResponse.json(
    {
      data: booking,
      meta: { paymentProvider: "mock", verificationProvider: "mock" },
    },
    { status: 201 },
  );
}
