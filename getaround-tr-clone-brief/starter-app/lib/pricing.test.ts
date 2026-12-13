import { describe, expect, it } from "vitest";
import { ADDITIONAL_DRIVER_FEE, PROTECTION_PLANS, calculateBookingQuote } from "./pricing";
import { vehicles } from "./vehicles";

describe("booking quote calculation", () => {
  const sampleVehicle = vehicles[0];

  it("calculates daily rental with standard protection", () => {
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
    expect(quote.totalAmount).toBe(sampleVehicle.dailyPrice * 2);
  });

  it("includes protection plan and additional driver fee", () => {
    const quote = calculateBookingQuote({
      vehicle: sampleVehicle,
      startsAt: new Date("2026-12-10T10:00:00Z"),
      endsAt: new Date("2026-12-12T10:00:00Z"),
      protectionPlan: "PLUS",
      additionalDriver: true,
    });
    expect(quote.protectionAmount).toBe(PROTECTION_PLANS.PLUS.price);
    expect(quote.additionalDriverAmount).toBe(ADDITIONAL_DRIVER_FEE);
    expect(quote.totalAmount).toBe(
      sampleVehicle.dailyPrice * 2 + PROTECTION_PLANS.PLUS.price + ADDITIONAL_DRIVER_FEE,
    );
  });
});
