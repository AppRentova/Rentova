import { describe, expect, it } from "vitest";
import { filterVehicles, normalizeSearchText, vehicles } from "./vehicles";

describe("vehicle search and filtering", () => {
  it("normalizes Turkish characters cleanly", () => {
    expect(normalizeSearchText("Kadıköy, Şişli")).toBe("kadikoy, sisli");
    expect(normalizeSearchText("Üsküdar")).toBe("uskudar");
  });

  it("matches district names regardless of Turkish diacritics", () => {
    const result = filterVehicles(vehicles, { location: "kadikoy" });
    expect(result.length).toBe(1);
    expect(result[0]?.id).toBe("renault-clio-kadikoy");
  });

  it("supports coordinate-based location queries from GPS", () => {
    const result = filterVehicles(vehicles, { location: "40.99100, 29.02700" });
    expect(result.length).toBe(10);
    expect(result[0]?.id).toBe("renault-clio-kadikoy");
  });

  it("filters by category, transmission, fuel, instantBook, and maxPrice", () => {
    const suvs = filterVehicles(vehicles, { category: "suv" });
    expect(suvs.every((v) => v.category === "suv")).toBe(true);

    const manuals = filterVehicles(vehicles, { transmission: "Manual" });
    expect(manuals.map((v) => v.id)).toEqual(["fiat-egea-uskudar"]);

    const electric = filterVehicles(vehicles, { fuel: "Electric" });
    expect(electric.map((v) => v.id)).toEqual(["tesla-model-3-maltepe"]);

    const budgetInstant = filterVehicles(vehicles, { instantBook: true, maxPrice: 1300 });
    expect(budgetInstant.every((v) => v.instantBook && v.dailyPrice <= 1300)).toBe(true);
  });
});
