import { describe, expect, it } from "vitest";
import { EXTRA_KM_FEE_TRY, FUEL_DIFFERENCE_UNIT_TRY, calculateTripAdjustment } from "./trips";

describe("trip check-out adjustments", () => {
  it("returns zero adjustment within included kilometers and matching fuel", () => {
    const result = calculateTripAdjustment({
      startMileage: 24500,
      endMileage: 24750,
      includedKmTotal: 500,
      startFuelPercent: 80,
      endFuelPercent: 80,
    });
    expect(result.drivenKm).toBe(250);
    expect(result.extraKm).toBe(0);
    expect(result.totalAdjustment).toBe(0);
  });

  it("charges extra km and fuel shortfall transparently", () => {
    const result = calculateTripAdjustment({
      startMileage: 10000,
      endMileage: 10550,
      includedKmTotal: 500,
      startFuelPercent: 80,
      endFuelPercent: 60,
    });
    expect(result.extraKm).toBe(50);
    expect(result.extraKmFee).toBe(50 * EXTRA_KM_FEE_TRY);
    expect(result.fuelFee).toBe(2 * FUEL_DIFFERENCE_UNIT_TRY);
    expect(result.totalAdjustment).toBe(50 * EXTRA_KM_FEE_TRY + 2 * FUEL_DIFFERENCE_UNIT_TRY);
  });
});
