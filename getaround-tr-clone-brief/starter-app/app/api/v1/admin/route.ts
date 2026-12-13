import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditLog, getAdminStore } from "../../../../lib/admin-store";

const adminPatchSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("QUEUE_DECISION"),
    ref: z.string().min(1),
    decision: z.enum(["Approved", "Rejected"]),
  }),
  z.object({
    type: z.literal("VEHICLE_UPDATE"),
    vehicleId: z.string().min(1),
    moderationStatus: z.enum(["ACTIVE", "IN_REVIEW", "PAUSED"]).optional(),
    reservedParking: z.boolean().optional(),
    isProOwner: z.boolean().optional(),
    dailyPrice: z.number().int().min(500).max(50000).optional(),
  }),
  z.object({
    type: z.literal("PAYMENT_ACTION"),
    paymentId: z.string().min(1),
    status: z.enum(["CAPTURED", "REFUNDED"]),
  }),
  z.object({
    type: z.literal("REVIEW_TOGGLE"),
    vehicleId: z.string().min(1),
    reviewId: z.string().min(1),
    hidden: z.boolean(),
  }),
  z.object({
    type: z.literal("PROMO_TOGGLE"),
    code: z.string().min(1),
    active: z.boolean(),
  }),
]);

export async function GET() {
  const store = getAdminStore();
  return NextResponse.json({
    data: {
      vehicles: store.vehicles,
      bookings: store.bookings,
      payments: store.payments,
      claims: store.claims,
      promos: store.promos,
      queueCases: store.queueCases,
      auditLogs: store.auditLogs,
    },
  });
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON" } },
      { status: 400 },
    );
  }

  const parsed = adminPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_ADMIN_ACTION", issues: parsed.error.flatten() } },
      { status: 422 },
    );
  }

  const store = getAdminStore();
  const payload = parsed.data;

  if (payload.type === "QUEUE_DECISION") {
    store.queueCases = store.queueCases.map((c) =>
      c.ref === payload.ref ? { ...c, status: payload.decision } : c,
    );
    store.claims = store.claims.map((clm) =>
      clm.id === payload.ref
        ? { ...clm, status: payload.decision === "Approved" ? "APPROVED" : "REJECTED" }
        : clm,
    );
    appendAuditLog(
      payload.decision === "Approved" ? "CASE_APPROVED" : "CASE_REJECTED",
      payload.ref,
    );
  } else if (payload.type === "VEHICLE_UPDATE") {
    store.vehicles = store.vehicles.map((v) =>
      v.id === payload.vehicleId
        ? {
            ...v,
            moderationStatus: payload.moderationStatus ?? v.moderationStatus,
            reservedParking: payload.reservedParking ?? v.reservedParking,
            isProOwner: payload.isProOwner ?? v.isProOwner,
            dailyPrice: payload.dailyPrice ?? v.dailyPrice,
          }
        : v,
    );
    appendAuditLog("VEHICLE_UPDATED", payload.vehicleId, JSON.stringify(payload));
  } else if (payload.type === "PAYMENT_ACTION") {
    store.payments = store.payments.map((p) =>
      p.id === payload.paymentId ? { ...p, status: payload.status } : p,
    );
    appendAuditLog(`PAYMENT_${payload.status}`, payload.paymentId);
  } else if (payload.type === "REVIEW_TOGGLE") {
    store.vehicles = store.vehicles.map((v) =>
      v.id === payload.vehicleId
        ? {
            ...v,
            reviews: v.reviews.map((r) =>
              r.id === payload.reviewId ? { ...r, hidden: payload.hidden } : r,
            ),
          }
        : v,
    );
    appendAuditLog(
      payload.hidden ? "REVIEW_HIDDEN" : "REVIEW_RESTORED",
      `${payload.vehicleId}:${payload.reviewId}`,
    );
  } else if (payload.type === "PROMO_TOGGLE") {
    store.promos = store.promos.map((p) =>
      p.code === payload.code ? { ...p, active: payload.active } : p,
    );
    appendAuditLog(payload.active ? "PROMO_ENABLED" : "PROMO_PAUSED", payload.code);
  }

  return NextResponse.json({
    data: {
      vehicles: store.vehicles,
      bookings: store.bookings,
      payments: store.payments,
      claims: store.claims,
      promos: store.promos,
      queueCases: store.queueCases,
      auditLogs: store.auditLogs,
    },
  });
}
