"use client";

import {
  Bluetooth,
  Calendar,
  CarFront,
  ChevronRight,
  Compass,
  Fuel,
  Gauge,
  KeyRound,
  MapPin,
  ParkingSquare,
  Settings2,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Vehicle } from "../lib/vehicles";
import { CarLocationMap } from "./car-location-map";

function getEquipmentIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("bluetooth")) return Bluetooth;
  if (lower.includes("gps")) return Compass;
  if (lower.includes("air") || lower.includes("klima")) return Snowflake;
  if (lower.includes("carplay") || lower.includes("android")) return Smartphone;
  if (lower.includes("cruise")) return Gauge;
  return CarFront;
}

export function CarDetailSections({ vehicle }: { vehicle: Vehicle }) {
  const [expandedDesc, setExpandedDesc] = useState(false);
  const isConnect = vehicle.accessMode === "CONNECT";
  const visibleReviews = vehicle.reviews.filter((r) => !r.hidden);

  const ratingHistogram = [5, 4, 3, 2, 1].map((stars) => {
    const count = visibleReviews.filter((r) => r.rating === stars).length;
    const pct = visibleReviews.length ? Math.round((count / visibleReviews.length) * 100) : 0;
    return { stars, pct };
  });

  const ownerInitials = vehicle.ownerName
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="detail-sections">
      <div className="detail-rating-summary">
        <div>
          <strong>{vehicle.rating.toFixed(1)}</strong>
          <div className="detail-stars" aria-label={`${vehicle.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star key={idx} aria-hidden="true" />
            ))}
          </div>
        </div>
        <a href="#reviews">
          <strong>{vehicle.reviewsCount}</strong>
          <span>Reviews</span>
        </a>
      </div>

      <section className="detail-card access-callout">
        <div>
          <h2>
            {isConnect
              ? "Unlock this car with your phone"
              : "Meet the owner for key handover"}
          </h2>
          <p>
            {isConnect
              ? "No need to meet anyone. Complete walkaround check-in photos and open the car with Rentova Connect — keys are inside."
              : "Meet the owner at the confirmed location with your original physical driving licence (no copies) and complete check-in photos together."}
          </p>
          <Link href="/trust" className="inline-trust-link">
            See how it works <ChevronRight aria-hidden="true" />
          </Link>
        </div>
        <div className="access-callout-icon" aria-hidden="true">
          {isConnect ? <Smartphone /> : <KeyRound />}
        </div>
      </section>

      <section className="detail-section-block">
        <h2>Pickup &amp; return location</h2>
        <div className="detail-card pickup-location-card">
          <div>
            <p className="pickup-address-line">
              <MapPin aria-hidden="true" />
              <span>
                {vehicle.district}, {vehicle.city} · exact street unlocked after booking
              </span>
            </p>
            <div className="pickup-parking-note">
              <ParkingSquare aria-hidden="true" />
              <span>
                {vehicle.reservedParking
                  ? "This car has a reserved parking space. Return to a guaranteed spot!"
                  : "Return the vehicle within the permitted neighbourhood parking zone."}
              </span>
            </div>
          </div>
          <CarLocationMap location={vehicle.location} label={vehicle.district} />
        </div>
      </section>

      <section className="detail-section-block">
        <h2>Owner</h2>
        <div className="detail-card owner-profile-card">
          <div className="owner-profile-top">
            <div className="owner-avatar" aria-hidden="true">
              {ownerInitials}
            </div>
            <div>
              <div className="owner-name-row">
                <strong>{vehicle.ownerName}</strong>
                {vehicle.isProOwner && <span className="owner-pro-badge">Pro</span>}
              </div>
              <p>
                ★ {vehicle.ownerRating.toFixed(1)} ({vehicle.ownerReviewsCount} trips) · Min.
                driver age {vehicle.minAge} · {vehicle.minLicenseYears}+ yrs licence
              </p>
            </div>
          </div>
          {vehicle.ownerProgram && (
            <div className="owner-program-row">
              <ShieldCheck aria-hidden="true" />
              <span>{vehicle.ownerProgram}</span>
            </div>
          )}
        </div>
      </section>

      <section className="detail-section-block">
        <h2>Car description</h2>
        <div className="detail-card">
          <p className={expandedDesc ? undefined : "description-clamped"}>
            {vehicle.description}
          </p>
          <p className="detail-rules" style={{ marginTop: 10 }}>
            Rules: {vehicle.rules.smoking ? "Smoking allowed" : "Non-smoking vehicle"} ·{" "}
            {vehicle.rules.pets ? "Pets allowed in carrier" : "No pets"} ·{" "}
            {vehicle.rules.abroad ? "Cross-border allowed" : "Domestic trips only"}
          </p>
          <button
            type="button"
            className="expand-desc-btn"
            onClick={() => setExpandedDesc((prev) => !prev)}
          >
            {expandedDesc ? "− Show less" : "+ See full description"}
          </button>
        </div>
      </section>

      <section className="detail-section-block">
        <h2>Passenger capacity</h2>
        <p className="detail-single-feature">
          <Users aria-hidden="true" /> {vehicle.seats} seats with seatbelt
        </p>
      </section>

      <section className="detail-section-block">
        <h2>Technical features</h2>
        <div className="detail-spec-grid">
          <div>
            <Settings2 aria-hidden="true" /> {vehicle.transmission}
          </div>
          <div>
            <Fuel aria-hidden="true" /> {vehicle.fuel}
          </div>
          <div>
            <Gauge aria-hidden="true" /> {vehicle.mileageRange}
          </div>
          <div>
            <Calendar aria-hidden="true" /> Year {vehicle.year}
          </div>
        </div>
      </section>

      <section className="detail-section-block">
        <h2>Equipment</h2>
        <div className="detail-spec-grid">
          {vehicle.equipment.map((item) => {
            const Icon = getEquipmentIcon(item);
            return (
              <div key={item}>
                <Icon aria-hidden="true" /> {item}
              </div>
            );
          })}
        </div>
      </section>

      <section id="reviews" className="detail-section-block">
        <h2>Reviews</h2>
        <div className="detail-card reviews-card">
          <div className="reviews-overview">
            <div className="reviews-score-col">
              <strong>{vehicle.rating.toFixed(1)}</strong>
              <div className="detail-stars">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} aria-hidden="true" />
                ))}
              </div>
              <span>{vehicle.reviewsCount}</span>
            </div>
            <div className="reviews-bars">
              {ratingHistogram.map((row) => (
                <div className="reviews-bar-row" key={row.stars}>
                  <span>{row.stars}</span>
                  <div className="reviews-bar-track">
                    <div className="reviews-bar-fill" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="reviews-list">
            {visibleReviews.map((review) => (
              <article key={review.id} className="review-entry">
                <div className="review-entry-head">
                  <div className="review-avatar" aria-hidden="true">
                    <UserCheck />
                  </div>
                  <div>
                    <strong>{review.author}</strong>
                    <small>{review.date}</small>
                  </div>
                </div>
                <div className="review-entry-meta">
                  <span className="review-inline-stars">{"★".repeat(review.rating)}</span>
                  <span>{review.tripSummary}</span>
                </div>
                <p>{review.comment}</p>
                <div className="review-tags">
                  {review.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
