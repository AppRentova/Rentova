import type { Vehicle, VehicleSearchFilters } from "./vehicles";

export async function fetchVehicles(
  filtersOrLocation?: string | VehicleSearchFilters,
): Promise<Vehicle[]> {
  const params = new URLSearchParams();
  const filters: VehicleSearchFilters =
    typeof filtersOrLocation === "string"
      ? { location: filtersOrLocation }
      : filtersOrLocation ?? {};

  if (filters.location) params.set("location", filters.location);
  if (filters.category && filters.category !== "all") params.set("category", filters.category);
  if (filters.accessMode && filters.accessMode !== "all") params.set("accessMode", filters.accessMode);
  if (filters.transmission && filters.transmission !== "all")
    params.set("transmission", filters.transmission);
  if (filters.fuel && filters.fuel !== "all") params.set("fuel", filters.fuel);
  if (filters.instantBook) params.set("instantBook", "true");
  if (typeof filters.maxPrice === "number" && filters.maxPrice > 0)
    params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort && filters.sort !== "recommended") params.set("sort", filters.sort);
  if (filters.coordinates) {
    params.set("lat", String(filters.coordinates.lat));
    params.set("lng", String(filters.coordinates.lng));
  }

  const query = params.toString();
  const response = await fetch(`/api/v1/vehicles/search${query ? `?${query}` : ""}`, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error("Araçlar yüklenemedi.");
  return ((await response.json()) as { data: Vehicle[] }).data;
}

export async function fetchVehicle(id: string): Promise<Vehicle> {
  const response = await fetch(`/api/v1/vehicles/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error("Araç bulunamadı.");
  return ((await response.json()) as { data: Vehicle }).data;
}
