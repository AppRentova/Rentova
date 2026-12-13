import type { Vehicle } from "./vehicles";

export type ProtectionPlanId = "STANDARD" | "PLUS" | "PREMIUM";

export const PROTECTION_PLANS: Record<
  ProtectionPlanId,
  {
    id: ProtectionPlanId;
    label: string;
    subtitle: string;
    dailyPrice: number;
    flatFallbackPrice: number;
    deductible: number;
    badge?: string;
  }
> = {
  STANDARD: {
    id: "STANDARD",
    label: "Limited",
    subtitle: "In case of damage, you are liable up to the standard deductible.",
    dailyPrice: 0,
    flatFallbackPrice: 0,
    deductible: 15000,
  },
  PLUS: {
    id: "PLUS",
    label: "Essential",
    subtitle: "Enhanced protection — a great balance of security and cost.",
    dailyPrice: 195,
    flatFallbackPrice: 390,
    deductible: 7500,
    badge: "Top choice",
  },
  PREMIUM: {
    id: "PREMIUM",
    label: "Premium",
    subtitle: "Maximum protection — lowest deductible for total peace of mind.",
    dailyPrice: 390,
    flatFallbackPrice: 690,
    deductible: 3000,
  },
};

export const ADDITIONAL_DRIVER_FEE = 0; // Free secondary verified drivers included in price
export const PREPAID_KM_RATE_TRY = 3;
export const OVERAGE_KM_RATE_TRY = 6;
export const MILEAGE_PACKAGE_OPTIONS = [0, 250, 500, 1000, 2000] as const;

export type PromoEntry = {
  code: string;
  discountPercent?: number;
  discountFlat?: number;
  active: boolean;
  description: string;
};

export const DEFAULT_PROMO_CODES: PromoEntry[] = [
  { code: "RENTOVA10", discountPercent: 10, active: true, description: "10% off base rental" },
  { code: "ILKSURUS", discountFlat: 250, active: true, description: "TRY 250 off first trip" },
];

export function calculateBookingQuote({
  vehicle,
  startsAt,
  endsAt,
  protectionPlan,
  additionalDriver = false,
  extraMileageKm = 0,
  promoDiscountAmount = 0,
}: {
  vehicle: Pick<Vehicle, "dailyPrice" | "hourlyPrice" | "includedKmPerDay">;
  startsAt: Date;
  endsAt: Date;
  protectionPlan: ProtectionPlanId;
  additionalDriver?: boolean;
  extraMileageKm?: number;
  promoDiscountAmount?: number;
}) {
  const durationMs = Math.max(endsAt.getTime() - startsAt.getTime(), 3_600_000);
  const totalHours = Math.ceil(durationMs / 3_600_000);
  const fullDays = Math.floor(totalHours / 24);
  const remainingHours = totalHours % 24;
  const billableDays = Math.max(1, Math.ceil(totalHours / 24));

  const originalRentalAmount =
    totalHours < 24
      ? Math.min(totalHours * vehicle.hourlyPrice, vehicle.dailyPrice)
      : fullDays * vehicle.dailyPrice +
        Math.min(remainingHours * vehicle.hourlyPrice, vehicle.dailyPrice);

  // Multi-day discount mirroring long-trip discount pricing
  const discountFactor = billableDays >= 7 ? 0.8 : billableDays >= 3 ? 0.9 : 1;
  const baseRentalAmount = Math.round(originalRentalAmount * discountFactor);
  const multiDaySavings = Math.max(0, originalRentalAmount - baseRentalAmount);

  const plan = PROTECTION_PLANS[protectionPlan];
  const protectionAmount = plan.dailyPrice * billableDays;
  const additionalDriverAmount = additionalDriver ? ADDITIONAL_DRIVER_FEE : 0;
  const cleanExtraKm = Math.max(0, Math.round(extraMileageKm));
  const mileagePackageAmount = cleanExtraKm * PREPAID_KM_RATE_TRY;
  const includedKm = (vehicle.includedKmPerDay ?? 250) * billableDays;

  const subtotalBeforePromo =
    baseRentalAmount + protectionAmount + additionalDriverAmount + mileagePackageAmount;
  const appliedPromoDiscount = Math.min(Math.max(0, promoDiscountAmount), subtotalBeforePromo);
  const totalAmount = subtotalBeforePromo - appliedPromoDiscount;

  return {
    totalHours,
    billableDays,
    originalRentalAmount,
    baseRentalAmount,
    multiDaySavings,
    protectionAmount,
    additionalDriverAmount,
    includedKm,
    extraMileageKm: cleanExtraKm,
    mileagePackageAmount,
    appliedPromoDiscount,
    totalAmount,
    currency: "TRY" as const,
  };
}
