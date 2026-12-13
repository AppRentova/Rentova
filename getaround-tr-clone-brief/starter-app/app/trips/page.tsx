import type { Metadata } from "next";
import { TripManager } from "../../components/trip-manager";

export const metadata: Metadata = { title: "Trips & Check-in" };

export default function TripsPage() {
  return (
    <main className="page-shell">
      <h1 className="page-title">Your trips, check-in to return.</h1>
      <p className="page-lead">
        Complete walkaround photo inspections, unlock Rentova Connect vehicles, call 24/7
        roadside assistance, or record return mileage and fuel.
      </p>
      <TripManager />
    </main>
  );
}
