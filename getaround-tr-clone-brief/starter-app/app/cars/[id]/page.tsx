import { notFound } from "next/navigation";
import { CarBookingSidebar } from "../../../components/car-booking-sidebar";
import { CarDetailSections } from "../../../components/car-detail-sections";
import { CarGallery } from "../../../components/car-gallery";
import { getManagedVehicle } from "../../../lib/admin-store";

export const dynamic = "force-dynamic";

export default async function CarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = getManagedVehicle(id);
  if (!v || v.moderationStatus !== "ACTIVE") notFound();

  return (
    <main className="page-shell">
      <CarGallery images={v.images} alt={v.name} />
      <div className="detail-grid" style={{ marginTop: 28 }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 8 }}>
            {v.name}
          </h1>
          <p className="detail-meta-row">
            {v.distance} · {v.year} · {v.seats} seats
          </p>
          <div className="detail-badges" style={{ marginTop: 12, marginBottom: 22 }}>
            {v.reservedParking && <span className="detail-badge">Reserved parking</span>}
            <span className="detail-badge">{v.fuel}</span>
            <span className="detail-badge">{v.transmission} transmission</span>
            <span className="detail-badge">
              {v.accessMode === "CONNECT"
                ? "Rentova Connect · 24/7 smartphone unlock"
                : "Key exchange · Meet owner"}
            </span>
          </div>
          <CarDetailSections vehicle={v} />
        </div>
        <CarBookingSidebar vehicle={v} />
      </div>
    </main>
  );
}
