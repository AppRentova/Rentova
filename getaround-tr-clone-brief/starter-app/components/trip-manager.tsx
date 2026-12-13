"use client";

import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  KeyRound,
  Lock,
  PhoneCall,
  Star,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { formatCurrency } from "../lib/i18n";
import {
  DEFAULT_TRIPS,
  TRIPS_STORAGE_KEY,
  calculateTripAdjustment,
  type ClaimRecord,
  type TripRecord,
} from "../lib/trips";

const WALKAROUND_ANGLES = ["Front bumper & hood", "Rear & trunk", "Left side", "Right side"];

export function TripManager() {
  const [trips, setTrips] = useState<TripRecord[]>(DEFAULT_TRIPS);
  const [selectedTripId, setSelectedTripId] = useState<string>(DEFAULT_TRIPS[0].id);
  const [feedback, setFeedback] = useState("");

  // Check-in state
  const [checkInPhotos, setCheckInPhotos] = useState<string[]>(WALKAROUND_ANGLES);
  const [startMileage, setStartMileage] = useState("24500");
  const [startFuel, setStartFuel] = useState("80");
  const [physicalLicenseChecked, setPhysicalLicenseChecked] = useState(false);

  // Check-out state
  const [endMileage, setEndMileage] = useState("24680");
  const [endFuel, setEndFuel] = useState("80");

  // Roadside & Incident state
  const [roadsideIssue, setRoadsideIssue] = useState("Flat tire / puncture");
  const [claimDesc, setClaimDesc] = useState("");
  const [distantPhoto, setDistantPhoto] = useState("distant-angle.jpg");
  const [closeupPhoto, setCloseupPhoto] = useState("closeup-45cm.jpg");

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRIPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TripRecord[];
        if (parsed.length > 0) {
          setTrips(parsed);
          setSelectedTripId(parsed[0].id);
        }
      }
    } catch {
      /* ignore parse errors */
    }
  }, []);

  const persistTrips = (next: TripRecord[]) => {
    setTrips(next);
    try {
      localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore storage errors */
    }
  };

  const trip = trips.find((t) => t.id === selectedTripId) ?? trips[0];

  const togglePhotoAngle = (angle: string) => {
    setCheckInPhotos((prev) =>
      prev.includes(angle) ? prev.filter((item) => item !== angle) : [...prev, angle],
    );
  };

  const handleCheckIn = (event: FormEvent) => {
    event.preventDefault();
    setFeedback("");
    if (checkInPhotos.length < 4) {
      setFeedback("All 4 walkaround photos are mandatory before starting your trip.");
      return;
    }
    if (trip.accessMode === "KEY_EXCHANGE" && !physicalLicenseChecked) {
      setFeedback(
        "Confirm physical driver's licence verification with the owner before key handover.",
      );
      return;
    }

    const updated = trips.map((item) =>
      item.id === trip.id
        ? {
            ...item,
            stage: "ACTIVE" as const,
            doorUnlocked: item.accessMode === "CONNECT" ? true : item.doorUnlocked,
            checkIn: {
              completedAt: new Date().toISOString(),
              mileage: Number(startMileage) || 24500,
              fuelPercent: Number(startFuel) || 80,
              photosChecked: checkInPhotos,
              physicalLicenseVerified: physicalLicenseChecked,
            },
          }
        : item,
    );
    persistTrips(updated);
    setEndMileage(String((Number(startMileage) || 24500) + 120));
    setEndFuel(startFuel);
    setFeedback(
      trip.accessMode === "CONNECT"
        ? "Check-in completed. Vehicle unlocked digitally — keys are inside the glovebox."
        : "Check-in completed. Insurance coverage is now active for your trip.",
    );
  };

  const toggleLock = () => {
    const updated = trips.map((item) =>
      item.id === trip.id ? { ...item, doorUnlocked: !item.doorUnlocked } : item,
    );
    persistTrips(updated);
    setFeedback(
      trip.doorUnlocked
        ? "Vehicle locked via Rentova Connect."
        : "Vehicle unlocked via Rentova Connect.",
    );
  };

  const handleRoadsideRequest = () => {
    const updated = trips.map((item) =>
      item.id === trip.id ? { ...item, roadsideRequested: roadsideIssue } : item,
    );
    persistTrips(updated);
    setFeedback(
      `24/7 Roadside Assistance dispatch logged for "${roadsideIssue}". Keep your phone reachable.`,
    );
  };

  const handleReportClaim = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback("");
    try {
      const response = await fetch("/api/v1/claims", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tripId: trip.id,
          reportedBy: "RENTER",
          description: claimDesc,
          distantPhotoName: distantPhoto,
          closeupPhotoName: closeupPhoto,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        setFeedback(json?.error?.issues?.fieldErrors?.description?.[0] || "Check incident details.");
        return;
      }
      const newClaim: ClaimRecord = {
        id: json.data.id,
        description: claimDesc,
        distantPhotoName: distantPhoto,
        closeupPhotoName: closeupPhoto,
        reportedBy: "RENTER",
        createdAt: json.data.createdAt,
      };
      const updated = trips.map((item) =>
        item.id === trip.id ? { ...item, claims: [newClaim, ...(item.claims ?? [])] } : item,
      );
      persistTrips(updated);
      setClaimDesc("");
      setFeedback(`Incident claim ${newClaim.id} submitted with distant & close-up photos.`);
    } catch {
      setFeedback("Unable to submit incident claim right now.");
    }
  };

  const handleCheckOut = (event: FormEvent) => {
    event.preventDefault();
    const startKm = trip.checkIn?.mileage ?? (Number(startMileage) || 24500);
    const startFuelVal = trip.checkIn?.fuelPercent ?? (Number(startFuel) || 80);
    const endKm = Number(endMileage) || startKm;
    const endFuelVal = Number(endFuel) || startFuelVal;

    if (endKm < startKm) {
      setFeedback("Return mileage cannot be lower than start mileage.");
      return;
    }

    const adj = calculateTripAdjustment({
      startMileage: startKm,
      endMileage: endKm,
      includedKmTotal: trip.includedKmTotal,
      startFuelPercent: startFuelVal,
      endFuelPercent: endFuelVal,
    });

    const updated = trips.map((item) =>
      item.id === trip.id
        ? {
            ...item,
            stage: "COMPLETED" as const,
            doorUnlocked: false,
            adjustmentAmount: adj.totalAdjustment,
            checkOut: {
              completedAt: new Date().toISOString(),
              mileage: endKm,
              fuelPercent: endFuelVal,
              photosChecked: WALKAROUND_ANGLES,
            },
          }
        : item,
    );
    persistTrips(updated);
    setFeedback(
      adj.totalAdjustment > 0
        ? `Check-out completed. Adjustment of ${formatCurrency(adj.totalAdjustment)} calculated (${adj.extraKm} extra km / fuel diff).`
        : "Check-out completed cleanly with zero extra charges. Please leave a review!",
    );
  };

  const handleReviewSubmit = (event: FormEvent) => {
    event.preventDefault();
    const updated = trips.map((item) =>
      item.id === trip.id
        ? {
            ...item,
            review: {
              rating,
              comment: reviewComment.trim() || "Smooth pickup and return.",
              createdAt: new Date().toISOString(),
            },
          }
        : item,
    );
    persistTrips(updated);
    setFeedback("Thank you! Your trip review has been recorded.");
  };

  if (!trip) {
    return (
      <div className="booking-panel">
        <p>No active trips yet.</p>
        <Link className="button button-lime" href="/search">
          Find a car
        </Link>
      </div>
    );
  }

  return (
    <div className="trips-shell">
      <aside className="trips-sidebar">
        <h2>Your trips</h2>
        {trips.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`trip-selector ${item.id === trip.id ? "is-active" : ""}`}
            onClick={() => {
              setSelectedTripId(item.id);
              setFeedback("");
              setClaimDesc("");
              setReviewComment("");
              if (item.checkIn) {
                setEndMileage(String(item.checkIn.mileage + 120));
                setEndFuel(String(item.checkIn.fuelPercent));
              }
            }}
          >
            <strong>{item.vehicleName}</strong>
            <span>
              {item.district} · {item.stage}
            </span>
          </button>
        ))}
      </aside>

      <section className="trips-workspace">
        <div className="booking-panel" style={{ position: "static" }}>
          <div className="trip-header-row">
            <div>
              <span className="trip-stage-pill">{trip.stage}</span>
              <h2>{trip.vehicleName}</h2>
              <p>
                <strong>Pick-up address:</strong> {trip.exactAddress}
              </p>
              <p>
                <strong>Owner:</strong> {trip.ownerName} · <strong>Protection:</strong>{" "}
                {trip.protectionPlan} · <strong>Included:</strong> {trip.includedKmTotal} km
              </p>
            </div>
            {trip.accessMode === "CONNECT" && trip.stage === "ACTIVE" && (
              <button type="button" className="button button-dark" onClick={toggleLock}>
                {trip.doorUnlocked ? <Lock aria-hidden="true" /> : <Unlock aria-hidden="true" />}
                {trip.doorUnlocked ? "Lock car" : "Unlock car"}
              </button>
            )}
          </div>

          {feedback && (
            <p className="login-message" role="status" style={{ marginTop: 14 }}>
              {feedback}
            </p>
          )}

          {trip.stage === "CONFIRMED" && (
            <form className="trip-stage-form" onSubmit={handleCheckIn}>
              <h3>
                <Camera aria-hidden="true" /> Stage 1: Mandatory Pre-Trip Check-in
              </h3>
              <p>
                Walkaround photos are required before unlocking or driving so insurance coverage
                is active.
              </p>
              <div className="walkaround-grid">
                {WALKAROUND_ANGLES.map((angle) => (
                  <label key={angle} className="walkaround-item">
                    <input
                      type="checkbox"
                      checked={checkInPhotos.includes(angle)}
                      onChange={() => togglePhotoAngle(angle)}
                    />
                    {angle}
                  </label>
                ))}
              </div>
              {trip.accessMode === "KEY_EXCHANGE" && (
                <label className="walkaround-item" style={{ marginTop: 10 }}>
                  <input
                    type="checkbox"
                    checked={physicalLicenseChecked}
                    onChange={(e) => setPhysicalLicenseChecked(e.target.checked)}
                  />
                  Owner verified original physical driving licence (no copies)
                </label>
              )}
              <div className="trip-inputs-row">
                <label>
                  <span>Start odometer (km)</span>
                  <input
                    type="number"
                    min="0"
                    value={startMileage}
                    onChange={(e) => setStartMileage(e.target.value)}
                    required
                  />
                </label>
                <label>
                  <span>Start fuel / battery (%)</span>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={startFuel}
                    onChange={(e) => setStartFuel(e.target.value)}
                    required
                  />
                </label>
              </div>
              <button className="button button-lime" type="submit">
                {trip.accessMode === "CONNECT"
                  ? "Complete check-in & unlock car"
                  : "Complete check-in & collect keys"}
              </button>
            </form>
          )}

          {trip.stage === "ACTIVE" && (
            <>
              <div className="trip-stage-form">
                <h3>
                  <PhoneCall aria-hidden="true" /> 24/7 Roadside Assistance
                </h3>
                <p>
                  Logged directly inside your active trip so towing and recovery coverage apply.
                </p>
                <div className="trip-inputs-row">
                  <label>
                    <span>Assistance type</span>
                    <select
                      value={roadsideIssue}
                      onChange={(e) => setRoadsideIssue(e.target.value)}
                    >
                      <option value="Flat tire / puncture">Flat tire / puncture</option>
                      <option value="Battery / mechanical breakdown">
                        Battery / mechanical breakdown
                      </option>
                      <option value="Accident / collision">Accident / collision</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    className="button button-dark"
                    style={{ alignSelf: "end" }}
                    onClick={handleRoadsideRequest}
                  >
                    Call roadside assistance
                  </button>
                </div>
                {trip.roadsideRequested && (
                  <p style={{ marginTop: 8, color: "var(--violet)", fontWeight: 700 }}>
                    Active dispatch: {trip.roadsideRequested}
                  </p>
                )}
              </div>

              <form className="trip-stage-form" onSubmit={handleReportClaim}>
                <h3>
                  <AlertTriangle aria-hidden="true" /> Report an Incident / Damage
                </h3>
                <p>
                  Attach both a distant context photo and a close-up (~45cm) damage photo.
                </p>
                <div className="trip-inputs-row">
                  <label>
                    <span>Distant photo file</span>
                    <input
                      value={distantPhoto}
                      onChange={(e) => setDistantPhoto(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    <span>Close-up (~45cm) photo file</span>
                    <input
                      value={closeupPhoto}
                      onChange={(e) => setCloseupPhoto(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <label className="trip-full-field">
                  <span>Incident description</span>
                  <input
                    placeholder="Describe what happened and any third-party details"
                    value={claimDesc}
                    onChange={(e) => setClaimDesc(e.target.value)}
                    required
                    minLength={10}
                  />
                </label>
                <button className="button button-dark" type="submit">
                  Submit incident claim
                </button>
                {trip.claims && trip.claims.length > 0 && (
                  <div className="trip-claims-list">
                    {trip.claims.map((claim) => (
                      <p key={claim.id}>
                        <strong>{claim.id}</strong> ({claim.reportedBy}): {claim.description}
                      </p>
                    ))}
                  </div>
                )}
              </form>

              <form className="trip-stage-form" onSubmit={handleCheckOut}>
                <h3>
                  <KeyRound aria-hidden="true" /> Stage 2: Return &amp; Check-out
                </h3>
                <div className="trip-inputs-row">
                  <label>
                    <span>Return odometer (km)</span>
                    <input
                      type="number"
                      min={trip.checkIn?.mileage ?? 0}
                      value={endMileage}
                      onChange={(e) => setEndMileage(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    <span>Return fuel / battery (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={endFuel}
                      onChange={(e) => setEndFuel(e.target.value)}
                      required
                    />
                  </label>
                </div>
                <button className="button button-lime" type="submit">
                  {trip.accessMode === "CONNECT"
                    ? "Complete check-out & lock car"
                    : "Complete check-out & return keys"}
                </button>
              </form>
            </>
          )}

          {trip.stage === "COMPLETED" && (
            <div className="trip-stage-form">
              <h3>
                <CheckCircle2 aria-hidden="true" /> Trip Completed
              </h3>
              <div className="price-lines">
                <div className="price-line">
                  <span>Distance driven</span>
                  <strong>
                    {Math.max(
                      0,
                      (trip.checkOut?.mileage ?? 0) - (trip.checkIn?.mileage ?? 0),
                    )}{" "}
                    km (incl. {trip.includedKmTotal} km)
                  </strong>
                </div>
                <div className="price-line">
                  <span>Mileage / fuel adjustments</span>
                  <strong>{formatCurrency(trip.adjustmentAmount ?? 0)}</strong>
                </div>
                <div className="price-line total">
                  <span>Final settled amount</span>
                  <strong>
                    {formatCurrency(trip.totalAmount + (trip.adjustmentAmount ?? 0))}
                  </strong>
                </div>
              </div>

              {trip.review ? (
                <p style={{ fontWeight: 700, color: "var(--violet)" }}>
                  Your review: ★ {trip.review.rating}/5 — &ldquo;{trip.review.comment}&rdquo;
                </p>
              ) : (
                <form className="trip-review-form" onSubmit={handleReviewSubmit}>
                  <h4>
                    <Star aria-hidden="true" /> Rate your trip with {trip.ownerName}
                  </h4>
                  <div className="trip-inputs-row">
                    <label>
                      <span>Rating</span>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        {[5, 4, 3, 2, 1].map((score) => (
                          <option key={score} value={score}>
                            {score} stars
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Review</span>
                      <input
                        placeholder="How was the car and hand-off?"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                      />
                    </label>
                  </div>
                  <button className="button button-dark" type="submit">
                    Submit review
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
