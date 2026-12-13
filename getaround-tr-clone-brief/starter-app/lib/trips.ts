import type { ProtectionPlanId } from "./pricing";
import type { AccessMode } from "./vehicles";

export type TripStage = "CONFIRMED" | "ACTIVE" | "COMPLETED";

export type InspectionRecord = {
  completedAt: string;
  mileage: number;
  fuelPercent: number;
  photosChecked: string[];
  physicalLicenseVerified?: boolean;
  notes?: string;
};

export type ClaimRecord = {
  id: string;
  description: string;
  distantPhotoName: string;
  closeupPhotoName: string;
  reportedBy: "RENTER" | "OWNER";
  createdAt: string;
};

export type ReviewRecord = {
  rating: number;
  comment: string;
  createdAt: string;
};

export type TripRecord = {
  id: string;
  vehicleId: string;
  vehicleName: string;
  district: string;
  city: string;
  exactAddress: string;
  accessMode: AccessMode;
  ownerName: string;
  protectionPlan: ProtectionPlanId;
  includedKmTotal: number;
  dailyPrice: number;
  totalAmount: number;
  startsAt: string;
  endsAt: string;
  stage: TripStage;
  doorUnlocked?: boolean;
  checkIn?: InspectionRecord;
  checkOut?: InspectionRecord;
  adjustmentAmount?: number;
  roadsideRequested?: string;
  claims?: ClaimRecord[];
  review?: ReviewRecord;
};

export const TRIPS_STORAGE_KEY = "rentova.trips";

export const DEFAULT_TRIPS: TripRecord[] = [
  {
    id: "trp_kadikoy_demo",
    vehicleId: "renault-clio-kadikoy",
    vehicleName: "Renault Clio",
    district: "Kadıköy",
    city: "Istanbul",
    exactAddress: "Caferağa Mah., Moda Cad. No: 42 (unlocked after approval)",
    accessMode: "CONNECT",
    ownerName: "Mert K.",
    protectionPlan: "PLUS",
    includedKmTotal: 500,
    dailyPrice: 1250,
    totalAmount: 2890,
    startsAt: new Date(Date.now() + 3_600_000).toISOString(),
    endsAt: new Date(Date.now() + 49 * 3_600_000).toISOString(),
    stage: "CONFIRMED",
    doorUnlocked: false,
    claims: [],
  },
];

export const EXTRA_KM_FEE_TRY = 6;
export const FUEL_DIFFERENCE_UNIT_TRY = 45;

export function calculateTripAdjustment({
  startMileage,
  endMileage,
  includedKmTotal,
  startFuelPercent,
  endFuelPercent,
}: {
  startMileage: number;
  endMileage: number;
  includedKmTotal: number;
  startFuelPercent: number;
  endFuelPercent: number;
}) {
  const drivenKm = Math.max(0, endMileage - startMileage);
  const extraKm = Math.max(0, drivenKm - includedKmTotal);
  const extraKmFee = extraKm * EXTRA_KM_FEE_TRY;

  const missingFuelSteps = Math.max(0, Math.ceil((startFuelPercent - endFuelPercent) / 10));
  const fuelFee = missingFuelSteps * FUEL_DIFFERENCE_UNIT_TRY;

  return {
    drivenKm,
    extraKm,
    extraKmFee,
    fuelFee,
    totalAdjustment: extraKmFee + fuelFee,
  };
}
