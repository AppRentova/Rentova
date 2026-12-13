"use client";

import { today } from "@internationalized/date";
import { Check, CheckCircle2, Lock, ShieldCheck, Smile, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatCurrency } from "../lib/i18n";
import {
  DEFAULT_PROMO_CODES,
  MILEAGE_PACKAGE_OPTIONS,
  OVERAGE_KM_RATE_TRY,
  PREPAID_KM_RATE_TRY,
  PROTECTION_PLANS,
  calculateBookingQuote,
  type PromoEntry,
  type ProtectionPlanId,
} from "../lib/pricing";
import { DEFAULT_TRIPS, TRIPS_STORAGE_KEY, type TripRecord } from "../lib/trips";
import type { Vehicle } from "../lib/vehicles";

type Confirmation = {
  bookingId: string;
  bookingStatus: string;
  paymentId: string;
  paymentStatus: string;
  totalAmount: number;
};

export function BookingFlow({
  vehicle,
  allVehicles,
  activePromos = DEFAULT_PROMO_CODES,
  initialPickupDate,
  initialPickupTime = "09:00",
  initialReturnDate,
  initialReturnTime = "10:00",
  initialStep = "pay",
}: {
  vehicle: Vehicle;
  allVehicles: Vehicle[];
  activePromos?: PromoEntry[];
  initialPickupDate?: string;
  initialPickupTime?: string;
  initialReturnDate?: string;
  initialReturnTime?: string;
  initialStep?: "mileage" | "pay";
}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicle.id);
  const selectedVehicle =
    allVehicles.find((item) => item.id === selectedVehicleId) ?? vehicle;

  const [step, setStep] = useState<"mileage" | "pay">(initialStep);
  const [mileageIndex, setMileageIndex] = useState(0);
  const extraMileageKm = MILEAGE_PACKAGE_OPTIONS[mileageIndex] ?? 0;

  const [protectionPlan, setProtectionPlan] = useState<ProtectionPlanId>("STANDARD");
  const [driverName, setDriverName] = useState("Rentova Driver");
  const [editingDriver, setEditingDriver] = useState(false);

  const [showPromoInput, setShowPromoInput] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoEntry | null>(null);
  const [promoMessage, setPromoMessage] = useState("");

  const [cardName, setCardName] = useState("");
  const [cardTokenPreview, setCardTokenPreview] = useState("•••• •••• •••• 4242");
  const [saveCard, setSaveCard] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  const [kycStatus, setKycStatus] = useState<"PENDING" | "APPROVED">("PENDING");
  const [licenseFrontReady, setLicenseFrontReady] = useState(true);
  const [licenseBackReady, setLicenseBackReady] = useState(true);
  const [idDocumentReady, setIdDocumentReady] = useState(true);
  const [selfieVerified, setSelfieVerified] = useState(true);
  const [kycBusy, setKycBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  useEffect(() => {
    fetch("/api/v1/verification")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data?.status === "APPROVED") {
          setKycStatus("APPROVED");
        }
      })
      .catch(() => {
        /* ignore */
      });
  }, []);

  const dates = useMemo(() => {
    const fallbackStart = today("Europe/Istanbul").add({ days: 2 }).toString();
    const fallbackEnd = today("Europe/Istanbul").add({ days: 4 }).toString();
    const startDateStr = initialPickupDate || fallbackStart;
    const endDateStr = initialReturnDate || fallbackEnd;
    const startsAt = new Date(`${startDateStr}T${initialPickupTime}:00+03:00`);
    const rawEndsAt = new Date(`${endDateStr}T${initialReturnTime}:00+03:00`);
    const endsAt =
      Number.isFinite(rawEndsAt.getTime()) && rawEndsAt.getTime() > startsAt.getTime()
        ? rawEndsAt
        : new Date(startsAt.getTime() + 48 * 3_600_000);
    return {
      startsAt,
      endsAt,
      startLabel: `${startDateStr} at ${initialPickupTime}`,
      endLabel: `${endDateStr} at ${initialReturnTime}`,
    };
  }, [initialPickupDate, initialPickupTime, initialReturnDate, initialReturnTime]);

  const baseQuoteForPromo = useMemo(
    () =>
      calculateBookingQuote({
        vehicle: selectedVehicle,
        startsAt: dates.startsAt,
        endsAt: dates.endsAt,
        protectionPlan,
        extraMileageKm,
      }),
    [selectedVehicle, dates.startsAt, dates.endsAt, protectionPlan, extraMileageKm],
  );

  const promoDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    return appliedPromo.discountPercent
      ? Math.round((baseQuoteForPromo.totalAmount * appliedPromo.discountPercent) / 100)
      : appliedPromo.discountFlat ?? 0;
  }, [appliedPromo, baseQuoteForPromo.totalAmount]);

  const quote = useMemo(
    () =>
      calculateBookingQuote({
        vehicle: selectedVehicle,
        startsAt: dates.startsAt,
        endsAt: dates.endsAt,
        protectionPlan,
        extraMileageKm,
        promoDiscountAmount: promoDiscount,
      }),
    [selectedVehicle, dates.startsAt, dates.endsAt, protectionPlan, extraMileageKm, promoDiscount],
  );

  const applyPromoCode = () => {
    const clean = promoCodeInput.trim().toUpperCase();
    const found = activePromos.find((p) => p.code === clean && p.active);
    if (!found) {
      setAppliedPromo(null);
      setPromoMessage("Invalid or inactive coupon code. Try RENTOVA10.");
      return;
    }
    setAppliedPromo(found);
    setPromoMessage(`Coupon ${found.code} applied (${found.description}).`);
  };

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
    if (!termsAccepted) {
      setErrorMessage("Please accept Rentova's terms of service to continue.");
      return;
    }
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
          additionalDriver: false,
          extraMileageKm,
          promoCode: appliedPromo?.code,
          driverName,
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
        includedKmTotal: quote.includedKm + quote.extraMileageKm,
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
            <span>Mileage allowance</span>
            <strong>{quote.includedKm + quote.extraMileageKm} km total</strong>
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
          <Link className="button button-dark" href="/admin">
            View in Admin panel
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
      <div className="booking-main-col">
        <div className="booking-stepper" role="tablist" aria-label="Checkout steps">
          <button
            type="button"
            role="tab"
            aria-selected={step === "mileage"}
            className={step === "mileage" ? "is-active" : ""}
            onClick={() => setStep("mileage")}
          >
            1. Mileage allowance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === "pay"}
            className={step === "pay" ? "is-active" : ""}
            onClick={() => setStep("pay")}
          >
            2. Confirm and pay
          </button>
        </div>

        {step === "mileage" ? (
          <section className="booking-panel" style={{ position: "static" }}>
            <h2>Mileage allowance</h2>
            <p className="booking-subcopy">
              Included: <strong>{quote.includedKm} km</strong>. If you plan to drive further,
              increase your mileage allowance at {formatCurrency(PREPAID_KM_RATE_TRY)} per km.
            </p>

            <div className="mileage-slider-card">
              <div className="mileage-slider-head">
                <strong>{quote.includedKm + extraMileageKm} km total</strong>
                <span className="mileage-pill">
                  {extraMileageKm === 0
                    ? "Included"
                    : `+${extraMileageKm} km · ${formatCurrency(quote.mileagePackageAmount)}`}
                </span>
              </div>
              <input
                type="range"
                aria-label="Extra mileage allowance"
                min={0}
                max={MILEAGE_PACKAGE_OPTIONS.length - 1}
                step={1}
                value={mileageIndex}
                onChange={(e) => setMileageIndex(Number(e.target.value))}
              />
              <div className="mileage-ticks">
                {MILEAGE_PACKAGE_OPTIONS.map((km, idx) => (
                  <button
                    key={km}
                    type="button"
                    className={mileageIndex === idx ? "is-active" : ""}
                    onClick={() => setMileageIndex(idx)}
                  >
                    {km === 0 ? "Included" : `+${km} km`}
                  </button>
                ))}
              </div>
              <p className="mileage-overage-note">
                If you exceed your mileage allowance, you&apos;ll pay{" "}
                {formatCurrency(OVERAGE_KM_RATE_TRY)} for each extra km when you return the car.
              </p>
            </div>

            <button
              type="button"
              className="button button-lime"
              style={{ marginTop: 18 }}
              onClick={() => setStep("pay")}
            >
              Confirm {quote.includedKm + extraMileageKm} km
            </button>
          </section>
        ) : (
          <section className="booking-panel" style={{ position: "static" }}>
            <div className="booking-vehicle-switch">
              <label>
                <span>Vehicle</span>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                >
                  {allVehicles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.district} ({formatCurrency(item.dailyPrice)}/day)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <h2 style={{ marginTop: 22 }}>Choose a protection plan</h2>
            <div className="protection-cards">
              {(Object.keys(PROTECTION_PLANS) as ProtectionPlanId[]).map((planId) => {
                const plan = PROTECTION_PLANS[planId];
                const selected = protectionPlan === plan.id;
                return (
                  <label
                    key={plan.id}
                    className={`protection-card ${selected ? "is-selected" : ""}`}
                  >
                    <div>
                      <div className="protection-title-row">
                        <strong>{plan.label}</strong>
                        {plan.badge && <span className="top-choice-badge">{plan.badge}</span>}
                      </div>
                      <p>
                        {plan.subtitle} Deductible cap: {formatCurrency(plan.deductible)}.
                      </p>
                    </div>
                    <div className="protection-right">
                      <strong>
                        {plan.dailyPrice === 0
                          ? "Included"
                          : `${formatCurrency(plan.dailyPrice)} / day`}
                      </strong>
                      <input
                        type="radio"
                        name="plan"
                        value={plan.id}
                        checked={selected}
                        onChange={() => setProtectionPlan(plan.id)}
                      />
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="booking-info-strip">
              <ShieldCheck aria-hidden="true" />
              <span>Comprehensive insurance and 24/7 roadside assistance included.</span>
            </div>

            <h2 style={{ marginTop: 26 }}>Driver verification (mandatory)</h2>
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

            <h2 style={{ marginTop: 28 }}>
              Payment method <Lock aria-hidden="true" style={{ verticalAlign: "middle" }} />
            </h2>
            <div className="payment-mock-card">
              <label>
                <span>Name on card</span>
                <input
                  type="text"
                  placeholder="AYSE KAYA"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </label>
              <label>
                <span>Mock tokenized card</span>
                <input
                  type="text"
                  value={cardTokenPreview}
                  onChange={(e) => setCardTokenPreview(e.target.value)}
                  aria-label="Mock card reference"
                />
              </label>
              <label className="walkaround-item">
                <input
                  type="checkbox"
                  checked={saveCard}
                  onChange={(e) => setSaveCard(e.target.checked)}
                />
                Save tokenized reference for future bookings (mock)
              </label>
              <p className="booking-note" style={{ marginTop: 4 }}>
                Tokenized mock provider boundary — raw card numbers are never persisted.
              </p>
            </div>

            <div className="free-cancellation-box" style={{ marginTop: 20 }}>
              <Smile aria-hidden="true" />
              <div>
                <strong>Free cancellation</strong>
                <span>
                  Up to {selectedVehicle.freeCancellationHours} hours before your rental starts
                </span>
              </div>
            </div>

            <label className="walkaround-item" style={{ marginTop: 18 }}>
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              I accept Rentova&apos;s terms of service
            </label>

            {errorMessage && (
              <p className="login-message" role="alert" style={{ marginTop: 14 }}>
                {errorMessage}
              </p>
            )}

            <button
              className="button button-lime"
              type="button"
              style={{ marginTop: 18, width: "100%" }}
              onClick={handleCheckout}
              disabled={submitting}
            >
              {submitting
                ? "Authorizing…"
                : `Confirm and pay ${formatCurrency(quote.totalAmount)}`}
            </button>
          </section>
        )}
      </div>

      <aside className="booking-summary-col">
        <div className="booking-panel">
          <div className="summary-car-head">
            <div>
              <h2>
                {selectedVehicle.name} ({selectedVehicle.year})
              </h2>
              <p>
                ★ {selectedVehicle.rating} ({selectedVehicle.reviewsCount}) ·{" "}
                {selectedVehicle.ownerName}{" "}
                {selectedVehicle.isProOwner && <span className="owner-pro-badge">Pro</span>}
              </p>
            </div>
            <Image
              src={selectedVehicle.image}
              alt={selectedVehicle.name}
              width={92}
              height={64}
              style={{ borderRadius: 4, objectFit: "cover" }}
            />
          </div>

          <div className="summary-dates-block">
            <strong>Rental dates</strong>
            <span>{dates.startLabel}</span>
            <span>{dates.endLabel}</span>
          </div>

          <div className="summary-driver-block">
            <span>
              Main driver: <strong>{driverName}</strong>
            </span>
            <button
              type="button"
              className="inline-trust-link"
              onClick={() => setEditingDriver((v) => !v)}
            >
              {editingDriver ? "done" : "edit"}
            </button>
          </div>
          {editingDriver && (
            <input
              type="text"
              className="summary-driver-input"
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              aria-label="Main driver name"
            />
          )}

          <div className="price-lines">
            <div className="price-line">
              <span>
                {quote.billableDays} {quote.billableDays === 1 ? "day" : "days"}, insurance and
                fees
              </span>
              <strong>{formatCurrency(quote.baseRentalAmount)}</strong>
            </div>
            <div className="price-line">
              <span>{quote.includedKm} km</span>
              <strong>Included</strong>
            </div>
            <div className="price-line">
              <span>
                Mileage package{" "}
                <button
                  type="button"
                  className="inline-trust-link"
                  onClick={() => setStep("mileage")}
                >
                  Edit
                </button>
              </span>
              <strong>
                {quote.extraMileageKm > 0
                  ? `+${quote.extraMileageKm} km · ${formatCurrency(quote.mileagePackageAmount)}`
                  : "—"}
              </strong>
            </div>
            {quote.protectionAmount > 0 && (
              <div className="price-line">
                <span>{PROTECTION_PLANS[protectionPlan].label} protection</span>
                <strong>{formatCurrency(quote.protectionAmount)}</strong>
              </div>
            )}
            {quote.appliedPromoDiscount > 0 && (
              <div className="price-line">
                <span>Promo ({appliedPromo?.code})</span>
                <strong>−{formatCurrency(quote.appliedPromoDiscount)}</strong>
              </div>
            )}
            <div className="price-line total">
              <span>Rental price</span>
              <strong>{formatCurrency(quote.totalAmount)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="inline-trust-link"
            onClick={() => setShowPromoInput((v) => !v)}
          >
            <Tag aria-hidden="true" style={{ verticalAlign: "middle", marginRight: 5 }} />
            You have a coupon code?
          </button>
          {showPromoInput && (
            <div className="promo-apply-row">
              <input
                type="text"
                placeholder="RENTOVA10 or ILKSURUS"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value)}
              />
              <button type="button" className="button button-dark" onClick={applyPromoCode}>
                Apply
              </button>
            </div>
          )}
          {promoMessage && <p className="booking-subcopy">{promoMessage}</p>}

          <div className="deposit-hold-box">
            <strong>Security deposit: {formatCurrency(selectedVehicle.deposit)}</strong>
            <span>Hold only · released after clean check-out</span>
            <small>
              Fees can apply if the car is dirty, returned late, parked illegally, or damaged.
            </small>
          </div>

          <ul className="summary-assurances">
            <li>
              <Check aria-hidden="true" /> Comprehensive insurance and 24/7 roadside assistance
            </li>
            <li>
              <Check aria-hidden="true" /> Free cancellation up to{" "}
              {selectedVehicle.freeCancellationHours}h before start
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
