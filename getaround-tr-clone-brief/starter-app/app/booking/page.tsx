import type { Metadata } from "next";
import { BookingFlow } from "../../components/booking-flow";

export const metadata: Metadata = { title: "Complete booking" };

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const vehicleParam = Array.isArray(params.vehicle) ? params.vehicle[0] : params.vehicle;

  return (
    <main className="page-shell">
      <h1 className="page-title">Complete your booking.</h1>
      <p className="page-lead">
        Review protection options, confirm driver verification and authorize your trip with
        transparent pricing.
      </p>
      <BookingFlow initialVehicleId={vehicleParam} />
    </main>
  );
}
