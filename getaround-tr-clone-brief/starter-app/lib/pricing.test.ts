import { describe, expect, it } from "vitest";
import {
  PREPAID_KM_RATE_TRY,
  PROTECTION_PLANS,
  calculateBookingQuote,
} from "./pricing";
import { vehicles } from "./vehicles";

describe("booking quote calculation", () => {
  const sampleVehicle = vehicles[0];

  it("calculates daily rental with standard protection and included km", () => {
    const quote = calculateBookingQuote({
      vehicle: sampleVehicle,
      startsAt: new Date("2026-12-10T10:00:00Z"),
      endsAt: new Date("2026-12-12T10:00:00Z"),
      protectionPlan: "STANDARD",
      additionalDriver: false,
    });
    expect(quote.billableDays).toBe(2);
    expect(quote.baseRentalAmount).toBe(sampleVehicle.dailyPrice * 2);
    expect(quote.protectionAmount).toBe(0);
    expect(quote.includedKm).toBe(sampleVehicle.includedKmPerDay * 2);
    expect(quote.totalAmount).toBe(sampleVehicle.dailyPrice * 2);
  });

  it("applies daily protection pricing, mileage packages and multi-day discount", () => {
    const quote = calculateBookingQuote({
      vehicle: sampleVehicle,
      startsAt: new Date("2026-12-10T10:00:00Z"),
      endsAt: new Date("2026-12-13T10:00:00Z"), // 3 days -> 10% multi-day discount
      protectionPlan: "PLUS",
      additionalDriver: true,
      extraMileageKm: 250,
    });
    expect(quote.billableDays).toBe(3);
    expect(quote.multiDaySavings).toBeGreaterThan(0);
    expect(quote.protectionAmount).toBe(PROTECTION_PLANS.PLUS.dailyPrice * 3);
    expect(quote.mileagePackageAmount).toBe(250 * PREPAID_KM_RATE_TRY);
    expect(quote.totalAmount).toBe(
      quote.baseRentalAmount + quote.protectionAmount + quote.mileagePackageAmount,
    );
  });
});
