import type { Metadata } from "next";
import { SearchWorkspace, type InitialSearchParams } from "../../components/search-workspace";
import { getActiveManagedVehicles } from "../../lib/admin-store";

export const metadata: Metadata = { title: "Search cars" };
export const dynamic = "force-dynamic";

function firstString(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const sortRaw = firstString(raw.sort);
  const sort =
    sortRaw === "price_asc" ||
    sortRaw === "rating_desc" ||
    sortRaw === "distance_asc" ||
    sortRaw === "recommended"
      ? sortRaw
      : undefined;

  const maxPriceNum = firstString(raw.maxPrice) ? Number(firstString(raw.maxPrice)) : undefined;

  const accessRaw = firstString(raw.accessMode);
  const accessMode =
    accessRaw === "CONNECT" || accessRaw === "KEY_EXCHANGE" ? accessRaw : undefined;

  const initialParams: InitialSearchParams = {
    location: firstString(raw.location),
    category: firstString(raw.category),
    accessMode,
    transmission: firstString(raw.transmission),
    fuel: firstString(raw.fuel),
    instantBook: firstString(raw.instantBook) === "true",
    maxPrice: Number.isFinite(maxPriceNum) ? maxPriceNum : undefined,
    sort,
    pickupDate: firstString(raw.pickupDate) ?? firstString(raw.pickup),
    returnDate: firstString(raw.returnDate) ?? firstString(raw.return),
    pickupTime: firstString(raw.pickupTime),
    returnTime: firstString(raw.returnTime),
  };

  const headingArea = initialParams.location || "Kadıköy, Istanbul";

  return (
    <main className="search-page">
      <h1 className="sr-only">Cars available near {headingArea}</h1>
      <SearchWorkspace vehicles={getActiveManagedVehicles()} initialParams={initialParams} />
    </main>
  );
}
