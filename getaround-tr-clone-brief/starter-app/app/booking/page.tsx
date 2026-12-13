import type { Metadata } from "next";
import { BookingFlow } from "../../components/booking-flow";
import { getActiveManagedVehicles, getAdminStore, getManagedVehicle } from "../../lib/admin-store";

export const metadata: Metadata = { title: "Complete booking" };
export const dynamic = "force-dynamic";

function firstString(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const vehicleParam = firstString(params.vehicle);
  const allActive = getActiveManagedVehicles();
  const initialVehicle =
    (vehicleParam ? getManagedVehicle(vehicleParam) : undefined) ?? allActive[0];
  const stepParam = firstString(params.step) === "mileage" ? "mileage" : "pay";

  return (
    <main className="page-shell">
      <h1 className="page-title">
        {stepParam === "mileage" ? "Adjust mileage allowance." : "Confirm and pay."}
      </h1>
      <p className="page-lead">
        Review mileage allowance, protection plans, driver verification and transparent deposit
        terms.
      </p>
      <BookingFlow
        vehicle={initialVehicle}
        allVehicles={allActive}
        activePromos={getAdminStore().promos}
        initialPickupDate={firstString(params.pickupDate)}
        initialPickupTime={firstString(params.pickupTime)}
        initialReturnDate={firstString(params.returnDate)}
        initialReturnTime={firstString(params.returnTime)}
        initialStep={stepParam}
      />
    </main>
  );
}
