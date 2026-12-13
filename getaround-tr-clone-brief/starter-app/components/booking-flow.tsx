"use client";

import { today } from "@internationalized/date";
import { CheckCircle2, KeyRound, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatCurrency } from "../lib/i18n";
import {
  ADDITIONAL_DRIVER_FEE,
  PROTECTION_PLANS,
  calculateBookingQuote,
  type ProtectionPlanId,
} from "../lib/pricing";
import { DEFAULT_TRIPS, TRIPS_STORAGE_KEY, type TripRecord } from "../lib/trips";
import { getVehicle, vehicles } from "../lib/vehicles";

type Confirmation = {
  bookingId: string;
  bookingStatus: string;
  paymentId: string;
  paymentStatus: string;
  totalAmount: number;
};

export function BookingFlow({ initialVehicleId }: { initialVehicleId?: string }) {
  const initialVehicle = (initialVehicleId && getVehicle(initialVehicleId)) || vehicles[0];
  const [vehicleId, setVehicleId] = useState(initialVehicle.id);
  const [days, setDays] = useState(2);
  const [protectionPlan, setProtectionPlan] = useState<ProtectionPlanId>("STANDARD");
  const [additionalDriver, setAdditionalDriver] = useState(false);

  const [kycStatus, setKycStatus] = useState<"PENDING" | "APPROVED">("PENDING");
  const [licenseFrontReady, setLicenseFrontReady] = useState(true);
  const [licenseBackReady, setLicenseBackReady] = useState(true);
  const [idDocumentReady, setIdDocumentReady] = useState(true);
  const [selfieVerified, setSelfieVerified] = useState(true);
  const [kycBusy, setKycBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const selectedVehicle = getVehicle(vehicleId) ?? vehicles[0];

  useEffect(() => {
    fetch("/api/v1/verification")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data?.status === "APPROVED") {
          setKycStatus("APPROVED");
        }
      })
      .catch(() => {
        /* ignore network errors */
      });
  }, []);

  const dates = useMemo(() => {
    const startCal = today("Europe/Istanbul").add({ days: 1 });
    const startsAt = new Date(`${startCal.toString()}T10:00:00+03:00`);
    const endsAt = new Date(startsAt.getTime() + days * 24 * 3_600_000);
    return { startsAt, endsAt };
  }, [days]);

  const quote = useMemo(
    () =>
      calculateBookingQuote({
        vehicle: selectedVehicle,
        startsAt: dates.startsAt,
        endsAt: dates.endsAt,
        protectionPlan,
        additionalDriver,
      }),
    [selectedVehicle, dates, protectionPlan, additionalDriver],
  );

  const completeMockVerification = async () => {
    if (!licenseFrontReady || !licenseBackReady || !idDocumentReady || !selfieVerified) {
      setErrorMessage(
        "Confirm licence front/back, ID/Passport, and live selfie checks to activate insurance coverage.",
      );
      return;
    }
    setKycBusy(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/v1/verification", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          documentType: "DRIVING_LICENSE",
          licenceNumber: "TR-34-89102",
          licenseFrontReady,
          licenseBackReady,
          idDocumentReady,
          selfieVerified,
        }),
      });
      if (!response.ok) throw new Error("Verification request failed");
      setKycStatus("APPROVED");
    } catch {
      setErrorMessage("Could not update verification status. Please try again.");
    } finally {
      setKycBusy(false);
    }
  };

  const handleCheckout = async () => {
    setSubmitting(true);
    setErrorMessage("");
    const idempotencyKey = crypto.randomUUID();
    try {
      const bookingRes = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          vehicleId: selectedVehicle.id,
          startsAt: dates.startsAt.toISOString(),
          endsAt: dates.endsAt.toISOString(),
          protectionPlan,
          additionalDriver,
          idempotencyKey,
        }),
      });
      const bookingJson = await bookingRes.json();
      if (!bookingRes.ok) {
        throw new Error(bookingJson?.error?.message || "Booking creation failed.");
      }

      const paymentRes = await fetch("/api/v1/payments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": idempotencyKey,
        },
        body: JSON.stringify({
          bookingId: bookingJson.data.id,
          amount: bookingJson.data.quote.totalAmount,
          currency: "TRY",
        }),
      });
      const paymentJson = await paymentRes.json();
      if (!paymentRes.ok) {
        throw new Error(paymentJson?.error?.message || "Payment authorization failed.");
      }

      const newTrip: TripRecord = {
        id: bookingJson.data.id,
        vehicleId: selectedVehicle.id,
        vehicleName: selectedVehicle.name,
        district: selectedVehicle.district,
        city: selectedVehicle.city,
        exactAddress: selectedVehicle.pickupNote,
        accessMode: selectedVehicle.accessMode,
        ownerName: selectedVehicle.ownerName,
        protectionPlan,
        includedKmTotal: selectedVehicle.includedKmPerDay * days,
        dailyPrice: selectedVehicle.dailyPrice,
        totalAmount: bookingJson.data.quote.totalAmount,
        startsAt: dates.startsAt.toISOString(),
        endsAt: dates.endsAt.toISOString(),
        stage: "CONFIRMED",
        doorUnlocked: false,
        claims: [],
      };

      try {
        const storedRaw = localStorage.getItem(TRIPS_STORAGE_KEY);
        const existingTrips: TripRecord[] = storedRaw ? JSON.parse(storedRaw) : DEFAULT_TRIPS;
        localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify([newTrip, ...existingTrips]));
      } catch {
        /* ignore localStorage quota errors */
      }

      setConfirmation({
        bookingId: bookingJson.data.id,
        bookingStatus: bookingJson.data.status,
        paymentId: paymentJson.data.id || idempotencyKey.slice(0, 8),
        paymentStatus: paymentJson.data.status,
        totalAmount: bookingJson.data.quote.totalAmount,
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to complete booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <section className="booking-panel booking-confirmation" aria-live="polite">
        <div className="booking-confirmed-badge">
          <CheckCircle2 aria-hidden="true" />
          <strong>Booking {confirmation.bookingStatus.toLowerCase()}</strong>
        </div>
        <h2>{selectedVehicle.name}</h2>
        <p>
          <strong>Exact pick-up location unlocked:</strong> {selectedVehicle.pickupNote}
        </p>
        <div className="price-lines">
          <div className="price-line">
            <span>Booking reference</span>
            <strong>{confirmation.bookingId}</strong>
          </div>
          <div className="price-line">
            <span>Access type</span>
            <strong>
              {selectedVehicle.accessMode === "CONNECT"
                ? "Rentova Connect (App unlock)"
                : "Key exchange (Meet owner)"}
            </strong>
          </div>
          <div className="price-line">
            <span>Payment authorization</span>
            <strong>
              {confirmation.paymentStatus} ({confirmation.paymentId})
            </strong>
          </div>
          <div className="price-line total">
            <span>Authorized total</span>
            <strong>{formatCurrency(confirmation.totalAmount)}</strong>
          </div>
        </div>
        <div className="booking-confirm-actions">
          <Link className="button button-lime" href="/trips">
            Open trip check-in
          </Link>
          <Link className="button button-dark" href="/search">
            Back to cars
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="booking-layout">
      <section className="booking-panel" style={{ position: "static" }}>
        <h2>Vehicle &amp; duration</h2>
        <div className="booking-controls">
          <label>
            <span>Selected vehicle</span>
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
              {vehicles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {item.district} ({formatCurrency(item.dailyPrice)}/day)
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Rental length (days)</span>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {[1, 2, 3, 5, 7].map((dayCount) => (
                <option key={dayCount} value={dayCount}>
                  {dayCount} {dayCount === 1 ? "day" : "days"}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="booking-access-banner">
          {selectedVehicle.accessMode === "CONNECT" ? (
            <>
              <Smartphone aria-hidden="true" />
              <div>
                <strong>Rentova Connect · Contactless</strong>
                <p>
                  Complete walkaround check-in photos to unlock doors from your phone. Keys
                  stay inside the glovebox.
                </p>
              </div>
            </>
          ) : (
            <>
              <KeyRound aria-hidden="true" />
              <div>
                <strong>Meet Owner · Key Exchange</strong>
                <p>
                  Bring your original physical driving licence (no copies) and complete
                  walkaround inspection photos with the owner.
                </p>
              </div>
            </>
          )}
        </div>

        <h2 style={{ marginTop: 28 }}>Protection</h2>
        <p className="booking-subcopy">
          Protection plans cannot be changed once your rental starts.
        </p>
        {(Object.keys(PROTECTION_PLANS) as ProtectionPlanId[]).map((planId) => {
          const plan = PROTECTION_PLANS[planId];
          return (
            <label className="price-line booking-radio-line" key={plan.id}>
              <span>
                <input
                  type="radio"
                  name="plan"
                  value={plan.id}
                  checked={protectionPlan === plan.id}
                  onChange={() => setProtectionPlan(plan.id)}
                />{" "}
                {plan.label} (deductible {formatCurrency(plan.deductible)})
              </span>
              <strong>{plan.price === 0 ? "Included" : formatCurrency(plan.price)}</strong>
            </label>
          );
        })}

        <label className="price-line booking-radio-line">
          <span>
            <input
              type="checkbox"
              checked={additionalDriver}
              onChange={(e) => setAdditionalDriver(e.target.checked)}
            />{" "}
            Add verified additional driver (only verified drivers are insured)
          </span>
          <strong>+{formatCurrency(ADDITIONAL_DRIVER_FEE)}</strong>
        </label>

        <h2 style={{ marginTop: 28 }}>Profile &amp; licence verification (mandatory for insurance)</h2>
        <div className="kyc-checklist">
          <label>
            <input
              type="checkbox"
              checked={licenseFrontReady}
              onChange={(e) => setLicenseFrontReady(e.target.checked)}
              disabled={kycStatus === "APPROVED"}
            />
            Driver&apos;s licence front photo
          </label>
          <label>
            <input
              type="checkbox"
              checked={licenseBackReady}
              onChange={(e) => setLicenseBackReady(e.target.checked)}
              disabled={kycStatus === "APPROVED"}
            />
            Driver&apos;s licence back photo
          </label>
          <label>
            <input
              type="checkbox"
              checked={idDocumentReady}
              onChange={(e) => setIdDocumentReady(e.target.checked)}
              disabled={kycStatus === "APPROVED"}
            />
            Government ID or passport
          </label>
          <label>
            <input
              type="checkbox"
              checked={selfieVerified}
              onChange={(e) => setSelfieVerified(e.target.checked)}
              disabled={kycStatus === "APPROVED"}
            />
            Live video selfie facial check
          </label>
        </div>

        <div className="booking-kyc-row">
          <p>
            Verification status:{" "}
            <strong>{kycStatus === "APPROVED" ? "Approved (mock)" : "Pending"}</strong>
          </p>
          {kycStatus !== "APPROVED" && (
            <button
              type="button"
              className="button button-dark"
              onClick={completeMockVerification}
              disabled={kycBusy}
            >
              {kycBusy ? "Verifying…" : "Verify profile (mock)"}
            </button>
          )}
        </div>

        {errorMessage && (
          <p className="login-message" role="alert" style={{ marginTop: 14 }}>
            {errorMessage}
          </p>
        )}

        <button
          className="button button-lime"
          type="button"
          style={{ marginTop: 22, width: "100%" }}
          onClick={handleCheckout}
          disabled={submitting}
        >
          {submitting ? "Authorizing…" : "Continue to mock payment"}
        </button>
      </section>

      <aside className="booking-panel">
        <h2>{selectedVehicle.name}</h2>
        <p>
          {selectedVehicle.district}, {selectedVehicle.city} · {selectedVehicle.transmission} ·{" "}
          {selectedVehicle.fuel}
        </p>
        <div className="price-lines">
          <div className="price-line">
            <span>
              {days} {days === 1 ? "day" : "days"} rental ({selectedVehicle.includedKmPerDay * days}{" "}
              km incl.)
            </span>
            <strong>{formatCurrency(quote.baseRentalAmount)}</strong>
          </div>
          <div className="price-line">
            <span>{PROTECTION_PLANS[protectionPlan].label} protection</span>
            <strong>
              {quote.protectionAmount === 0
                ? "Included"
                : formatCurrency(quote.protectionAmount)}
            </strong>
          </div>
          <div className="price-line">
            <span>Security deposit (hold only)</span>
            <strong>{formatCurrency(selectedVehicle.deposit)}</strong>
          </div>
          {quote.additionalDriverAmount > 0 && (
            <div className="price-line">
              <span>Additional driver</span>
              <strong>{formatCurrency(quote.additionalDriverAmount)}</strong>
            </div>
          )}
          <div className="price-line total">
            <span>Total</span>
            <strong>{formatCurrency(quote.totalAmount)}</strong>
          </div>
        </div>
        <p className="booking-note">
          <ShieldCheck aria-hidden="true" /> Mock authorization only; no card data is stored.
        </p>
      </aside>
    </div>
  );
}
