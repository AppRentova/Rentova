import { DEFAULT_PROMO_CODES, type PromoEntry } from "./pricing";
import { vehicles as seedVehicles, type Vehicle, type VehicleReview } from "./vehicles";

export type VehicleModerationStatus = "ACTIVE" | "IN_REVIEW" | "PAUSED";

export type AdminVehicleRecord = Vehicle & {
  moderationStatus: VehicleModerationStatus;
};

export type AdminBookingRecord = {
  id: string;
  vehicleId: string;
  vehicleName: string;
  driverName: string;
  startsAt: string;
  endsAt: string;
  protectionPlan: "STANDARD" | "PLUS" | "PREMIUM";
  extraMileageKm: number;
  promoCode?: string;
  totalAmount: number;
  depositAmount: number;
  status: "PENDING" | "CONFIRMED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  createdAt: string;
};

export type AdminPaymentRecord = {
  id: string;
  bookingId: string;
  amount: number;
  depositHold: number;
  currency: "TRY";
  status: "AUTHORIZED" | "CAPTURED" | "REFUNDED";
  provider: "mock";
  createdAt: string;
};

export type AdminClaimRecord = {
  id: string;
  tripId: string;
  reportedBy: "RENTER" | "OWNER";
  description: string;
  distantPhotoName: string;
  closeupPhotoName: string;
  status: "OPEN" | "APPROVED" | "REJECTED";
  deadlineNote: string;
  createdAt: string;
};

export type AdminQueueCase = {
  ref: string;
  label: string;
  status: "Pending" | "Review" | "Flagged" | "Open" | "Approved" | "Rejected";
};

export type AdminAuditEntry = {
  id: string;
  actor: string;
  action: string;
  target: string;
  detail?: string;
  timestamp: string;
};

type AdminState = {
  vehicles: AdminVehicleRecord[];
  bookings: AdminBookingRecord[];
  payments: AdminPaymentRecord[];
  claims: AdminClaimRecord[];
  promos: PromoEntry[];
  queueCases: AdminQueueCase[];
  auditLogs: AdminAuditEntry[];
};

const globalStore = globalThis as typeof globalThis & { __rentovaAdminStore?: AdminState };

function createInitialState(): AdminState {
  return {
    vehicles: seedVehicles.map((v) => ({
      ...v,
      reviews: v.reviews.map((r) => ({ ...r })),
      moderationStatus: "ACTIVE",
    })),
    bookings: [
      {
        id: "BK-9041",
        vehicleId: "renault-clio-kadikoy",
        vehicleName: "Renault Clio",
        driverName: "Elif D.",
        startsAt: "2026-12-17T06:30:00+03:00",
        endsAt: "2026-12-19T10:00:00+03:00",
        protectionPlan: "PLUS",
        extraMileageKm: 250,
        totalAmount: 3640,
        depositAmount: 3000,
        status: "CONFIRMED",
        createdAt: "2026-12-12T10:00:00Z",
      },
      {
        id: "BK-9042",
        vehicleId: "volvo-xc40-bakirkoy",
        vehicleName: "Volvo XC40",
        driverName: "Murat A.",
        startsAt: "2026-12-20T09:00:00+03:00",
        endsAt: "2026-12-23T09:00:00+03:00",
        protectionPlan: "PREMIUM",
        extraMileageKm: 0,
        totalAmount: 7515,
        depositAmount: 5500,
        status: "PENDING",
        createdAt: "2026-12-12T14:20:00Z",
      },
    ],
    payments: [
      {
        id: "PAY-1029",
        bookingId: "BK-9041",
        amount: 3640,
        depositHold: 3000,
        currency: "TRY",
        status: "AUTHORIZED",
        provider: "mock",
        createdAt: "2026-12-12T10:01:00Z",
      },
      {
        id: "PAY-1030",
        bookingId: "BK-9042",
        amount: 7515,
        depositHold: 5500,
        currency: "TRY",
        status: "AUTHORIZED",
        provider: "mock",
        createdAt: "2026-12-12T14:21:00Z",
      },
    ],
    claims: [],
    promos: DEFAULT_PROMO_CODES.map((p) => ({ ...p })),
    queueCases: [
      { ref: "KYC-2048", label: "Driving licence review", status: "Pending" },
      { ref: "CAR-8831", label: "Vehicle moderation", status: "Review" },
      { ref: "PAY-1029", label: "Authorization mismatch", status: "Flagged" },
      { ref: "DMG-4012", label: "Damage claim", status: "Open" },
    ],
    auditLogs: [
      {
        id: "aud_init_1",
        actor: "ops@rentova",
        action: "CASE_FLAGGED",
        target: "PAY-1029",
        detail: "Initial risk review flag",
        timestamp: "10:15",
      },
    ],
  };
}

export function getAdminStore(): AdminState {
  if (!globalStore.__rentovaAdminStore) {
    globalStore.__rentovaAdminStore = createInitialState();
  }
  return globalStore.__rentovaAdminStore;
}

export function appendAuditLog(action: string, target: string, detail?: string) {
  const store = getAdminStore();
  const timestamp = new Date().toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  store.auditLogs.unshift({
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actor: "ops@rentova",
    action,
    target,
    detail,
    timestamp,
  });
}

export function getManagedVehicle(id: string): AdminVehicleRecord | undefined {
  return getAdminStore().vehicles.find((v) => v.id === id);
}

export function getActiveManagedVehicles(): AdminVehicleRecord[] {
  return getAdminStore().vehicles.filter((v) => v.moderationStatus === "ACTIVE");
}

export function resolvePromoDiscount(code: string | undefined, subtotal: number): {
  valid: boolean;
  discountAmount: number;
  promo?: PromoEntry;
} {
  if (!code) return { valid: false, discountAmount: 0 };
  const clean = code.trim().toUpperCase();
  const promo = getAdminStore().promos.find((p) => p.code === clean && p.active);
  if (!promo) return { valid: false, discountAmount: 0 };
  const discountAmount = promo.discountPercent
    ? Math.round((subtotal * promo.discountPercent) / 100)
    : promo.discountFlat ?? 0;
  return { valid: true, discountAmount, promo };
}

export function listAllReviewsWithVehicle(): Array<{
  vehicleId: string;
  vehicleName: string;
  review: VehicleReview;
}> {
  const out: Array<{ vehicleId: string; vehicleName: string; review: VehicleReview }> = [];
  for (const v of getAdminStore().vehicles) {
    for (const review of v.reviews) {
      out.push({ vehicleId: v.id, vehicleName: v.name, review });
    }
  }
  return out;
}
