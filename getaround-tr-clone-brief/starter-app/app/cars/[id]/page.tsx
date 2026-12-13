import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gauge, KeyRound, ShieldCheck, Smartphone, Star, Users } from "lucide-react";
import { formatCurrency } from "../../../lib/i18n";
import { PROTECTION_PLANS } from "../../../lib/pricing";
import { getVehicle, vehicles } from "../../../lib/vehicles";

export function generateStaticParams() {
  return vehicles.map((v) => ({ id: v.id }));
}

export default async function CarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = getVehicle(id);
  if (!v) notFound();

  const plusPrice = PROTECTION_PLANS.PLUS.price;
  const isConnect = v.accessMode === "CONNECT";

  return (
    <main className="page-shell">
      <div className="detail-grid">
        <div>
          <div className="detail-image">
            <Image
              src={v.image}
              alt={v.name}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 65vw"
              quality={78}
            />
          </div>
          <div className="detail-badges">
            <span className="detail-badge">
              {isConnect ? <Smartphone aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
              {isConnect ? "Rentova Connect · 24/7 smartphone unlock" : "Key exchange · Meet owner"}
            </span>
            <span className="detail-badge">
              Min. age {v.minAge} · {v.minLicenseYears}+ yrs licence
            </span>
          </div>
          <h1 className="page-title" style={{ marginTop: 18 }}>
            {v.name} ({v.year})
          </h1>
          <p className="page-lead">
            {v.district}, {v.city} · Exact address is revealed after booking approval.
          </p>
          <div className="feature-list">
            <div>
              <Users aria-hidden="true" /> {v.seats} seats
            </div>
            <div>
              <Gauge aria-hidden="true" /> {v.transmission}
            </div>
            <div>{v.fuel}</div>
          </div>

          <h2>Hand-off &amp; eligibility</h2>
          <p>
            Hosted by <strong>{v.ownerName}</strong> ·{" "}
            {isConnect
              ? "Unlock the vehicle from the Rentova Trips screen after completing your check-in walkaround photos. Keys are inside the glovebox."
              : "Meet the owner at the approved hand-off point with your original physical driving licence (photocopies are not accepted) and complete walkaround photos together."}
          </p>

          <h2 style={{ marginTop: 28 }}>Trip-ready details &amp; house rules</h2>
          <p>
            Includes {v.includedKmPerDay} km/day · Refundable security deposit{" "}
            {formatCurrency(v.deposit)}.
          </p>
          <ul className="detail-rules-list">
            <li>Smoking: {v.rules.smoking ? "Allowed" : "Not allowed"}</li>
            <li>Pets: {v.rules.pets ? "Allowed in carrier" : "Not allowed"}</li>
            <li>Cross-border trips: {v.rules.abroad ? "Allowed with notice" : "Domestic only"}</li>
            <li>Mandatory photo check-in &amp; check-out required for insurance coverage.</li>
          </ul>
          <p style={{ marginTop: 14 }}>
            <Link className="inline-trust-link" href="/trust">
              Read insurance, verification &amp; 24/7 roadside coverage rules →
            </Link>
          </p>
        </div>
        <aside className="booking-panel">
          <h2>
            {formatCurrency(v.dailyPrice)} <small>/ day</small>
          </h2>
          <p>
            <Star aria-hidden="true" /> {v.rating} ({v.reviewsCount} trips) ·{" "}
            {v.instantBook ? "Instant booking" : "Owner approval"}
          </p>
          <div className="price-lines">
            <div className="price-line">
              <span>2 days</span>
              <strong>{formatCurrency(v.dailyPrice * 2)}</strong>
            </div>
            <div className="price-line">
              <span>Plus protection plan</span>
              <strong>{formatCurrency(plusPrice)}</strong>
            </div>
            <div className="price-line total">
              <span>Total</span>
              <strong>{formatCurrency(v.dailyPrice * 2 + plusPrice)}</strong>
            </div>
          </div>
          <Link className="button button-lime" href={`/booking?vehicle=${v.id}`}>
            Continue booking
          </Link>
          <p>
            <ShieldCheck aria-hidden="true" /> Includes 24/7 roadside assistance once profile
            verification and check-in photos are completed.
          </p>
        </aside>
      </div>
    </main>
  );
}
