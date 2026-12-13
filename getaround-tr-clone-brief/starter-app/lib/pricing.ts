import type { Vehicle } from "./vehicles";

export type ProtectionPlanId = "STANDARD" | "PLUS" | "PREMIUM";

export const PROTECTION_PLANS: Record<
  ProtectionPlanId,
  { id: ProtectionPlanId; label: string; labelTr: string; price: number; deductible: number }
> = {
  STANDARD: { id: "STANDARD", label: "Standard", labelTr: "Standart", price: 0, deductible: 15000 },
  PLUS: { id: "PLUS", label: "Plus", labelTr: "Plus", price: 390, deductible: 7500 },
  PREMIUM: { id: "PREMIUM", label: "Premium", labelTr: "Premium", price: 690, deductible: 3000 },
};

export const ADDITIONAL_DRIVER_FEE = 250;

export function calculateBookingQuote({
  vehicle,
  startsAt,
  endsAt,
  protectionPlan,
  additionalDriver = false,
}: {
  vehicle: Pick<Vehicle, "dailyPrice" | "hourlyPrice">;
  startsAt: Date;
  endsAt: Date;
  protectionPlan: ProtectionPlanId;
  additionalDriver?: boolean;
}) {
  const durationMs = Math.max(endsAt.getTime() - startsAt.getTime(), 3_600_000);
  const totalHours = Math.ceil(durationMs / 3_600_000);
  const fullDays = Math.floor(totalHours / 24);
  const remainingHours = totalHours % 24;

  const baseRentalAmount =
    totalHours < 24
      ? Math.min(totalHours * vehicle.hourlyPrice, vehicle.dailyPrice)
      : fullDays * vehicle.dailyPrice +
        Math.min(remainingHours * vehicle.hourlyPrice, vehicle.dailyPrice);

  const protectionAmount = PROTECTION_PLANS[protectionPlan].price;
  const additionalDriverAmount = additionalDriver ? ADDITIONAL_DRIVER_FEE : 0;
  const totalAmount = baseRentalAmount + protectionAmount + additionalDriverAmount;

  return {
    totalHours,
    billableDays: Math.max(1, Math.ceil(totalHours / 24)),
    baseRentalAmount,
    protectionAmount,
    additionalDriverAmount,
    totalAmount,
    currency: "TRY" as const,
  };
}
