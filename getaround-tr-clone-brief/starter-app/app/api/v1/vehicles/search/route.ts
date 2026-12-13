import { NextResponse } from "next/server";
import { getActiveManagedVehicles } from "../../../../../lib/admin-store";
import { filterVehicles } from "../../../../../lib/vehicles";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const location = url.searchParams.get("location") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const accessModeParam = url.searchParams.get("accessMode");
  const accessMode =
    accessModeParam === "CONNECT" || accessModeParam === "KEY_EXCHANGE"
      ? accessModeParam
      : undefined;
  const transmission = url.searchParams.get("transmission") ?? undefined;
  const fuel = url.searchParams.get("fuel") ?? undefined;
  const instantBook = url.searchParams.get("instantBook") === "true";
  const maxPriceParam = url.searchParams.get("maxPrice");
  const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;
  const sortParam = url.searchParams.get("sort");
  const sort =
    sortParam === "price_asc" ||
    sortParam === "rating_desc" ||
    sortParam === "distance_asc" ||
    sortParam === "recommended"
      ? sortParam
      : undefined;

  const latParam = url.searchParams.get("lat");
  const lngParam = url.searchParams.get("lng");
  const lat = latParam !== null ? Number(latParam) : NaN;
  const lng = lngParam !== null ? Number(lngParam) : NaN;
  const coordinates =
    Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;

  const result = filterVehicles(getActiveManagedVehicles(), {
    location,
    category,
    accessMode,
    transmission,
    fuel,
    instantBook,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    sort,
    coordinates,
  });

  return NextResponse.json({
    data: result,
    meta: { provider: "mock", count: result.length },
  });
}
