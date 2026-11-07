import type { Vehicle } from "./vehicles";
export async function fetchVehicles(location?: string): Promise<Vehicle[]> {
  const response = await fetch(`/api/v1/vehicles/search${location ? `?location=${encodeURIComponent(location)}` : ""}`, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("Araçlar yüklenemedi.");
  return (await response.json() as { data: Vehicle[] }).data;
}
export async function fetchVehicle(id: string): Promise<Vehicle> {
  const response = await fetch(`/api/v1/vehicles/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error("Araç bulunamadı.");
  return (await response.json() as { data: Vehicle }).data;
}
