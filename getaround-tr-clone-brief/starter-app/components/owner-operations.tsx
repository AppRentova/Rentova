"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { formatCurrency } from "../lib/i18n";

type BookingRequest = {
  id: string;
  vehicle: string;
  renter: string;
  window: string;
  payout: number;
  status: "Pending" | "Confirmed" | "Declined";
};

const MAKE_MODELS: Record<string, { models: string[]; baseRate: number }> = {
  Renault: { models: ["Clio", "Megane", "Captur"], baseRate: 1280 },
  Toyota: { models: ["Corolla Cross", "Corolla Hybrid", "Yaris"], baseRate: 1480 },
  Peugeot: { models: ["208", "2008", "3008"], baseRate: 1380 },
  Fiat: { models: ["Egea", "500"], baseRate: 1180 },
  Hyundai: { models: ["i20", "Bayon", "Tucson"], baseRate: 1340 },
  Volkswagen: { models: ["Polo", "Golf", "T-Roc"], baseRate: 1520 },
  BMW: { models: ["3 Series", "1 Series", "X1"], baseRate: 2150 },
  Tesla: { models: ["Model 3", "Model Y"], baseRate: 2450 },
};

const MILEAGE_BANDS = [
  { label: "0-50,000 km", factor: 1.05 },
  { label: "50-100,000 km", factor: 1 },
  { label: "100-150,000 km", factor: 0.92 },
  { label: "150-200,000 km", factor: 0.85 },
];

const initialRequests: BookingRequest[] = [
  {
    id: "REQ-401",
    vehicle: "Renault Clio · Kadıköy",
    renter: "Ayşe K. (Verified)",
    window: "Fri 10:00 – Sun 18:00",
    payout: 2125,
    status: "Pending",
  },
  {
    id: "REQ-402",
    vehicle: "Fiat Egea · Üsküdar",
    renter: "Emir T. (Verified)",
    window: "Mon 09:00 – Tue 09:00",
    payout: 1003,
    status: "Confirmed",
  },
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function OwnerOperations() {
  const [requests, setRequests] = useState<BookingRequest[]>(initialRequests);
  const [blockedDays, setBlockedDays] = useState<string[]>(["Wed"]);
  const [claimStatus, setClaimStatus] = useState("");

  // Car earnings estimator bar state (matching List your car flow)
  const [make, setMake] = useState("Peugeot");
  const [model, setModel] = useState("208");
  const [year, setYear] = useState("2024");
  const [mileageBand, setMileageBand] = useState("50-100,000 km");
  const [nearAddress, setNearAddress] = useState("Kadıköy, Istanbul");
  const [rentalMode, setRentalMode] = useState<"CONNECT" | "KEY_EXCHANGE">("CONNECT");
  const [sharedDays, setSharedDays] = useState(14);
  const [estimatorExpanded, setEstimatorExpanded] = useState(true);

  const handleMakeChange = (nextMake: string) => {
    setMake(nextMake);
    const models = MAKE_MODELS[nextMake]?.models ?? ["Standard"];
    setModel(models[0]);
  };

  const toggleDay = (day: string) => {
    setBlockedDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day],
    );
  };

  const updateRequest = (id: string, status: "Confirmed" | "Declined") => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const reportOwnerIncident = async () => {
    setClaimStatus("Submitting incident report…");
    try {
      const response = await fetch("/api/v1/claims", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tripId: "REQ-402",
          reportedBy: "OWNER",
          description: "Minor rear bumper scuff noticed during post-trip inspection.",
          distantPhotoName: "owner-rear-overview.jpg",
          closeupPhotoName: "owner-bumper-45cm.jpg",
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error("Failed");
      setClaimStatus(`Claim ${json.data.id} opened (${json.data.deadlineNote})`);
    } catch {
      setClaimStatus("Could not submit owner claim.");
    }
  };

  const makeRate = MAKE_MODELS[make]?.baseRate ?? 1350;
  const mileageFactor =
    MILEAGE_BANDS.find((band) => band.label === mileageBand)?.factor ?? 1;
  const yearFactor = Number(year) >= 2023 ? 1.08 : 0.96;
  const connectBoost = rentalMode === "CONNECT" ? 1.2 : 1;

  const grossMonthly = Math.round(
    makeRate * sharedDays * mileageFactor * yearFactor * connectBoost,
  );
  const platformFee = Math.round(grossMonthly * 0.15);
  const netMonthly = grossMonthly - platformFee;

  return (
    <>
      <section id="calendar" className="owner-vehicle-section">
        <h2>Availability calendar &amp; booking requests</h2>
        <p className="page-lead" style={{ marginBottom: 16 }}>
          Block unavailable days, approve renter requests, and inspect physical licences on Key
          Exchange hand-offs.
        </p>

        <div className="availability-pills" role="group" aria-label="Weekly availability">
          {WEEK_DAYS.map((day) => {
            const blocked = blockedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                className={`availability-pill ${blocked ? "is-blocked" : "is-open"}`}
                aria-pressed={!blocked}
                onClick={() => toggleDay(day)}
              >
                <strong>{day}</strong>
                <span>{blocked ? "Blocked" : "Available"}</span>
              </button>
            );
          })}
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Vehicle</th>
              <th>Renter</th>
              <th>Window</th>
              <th>Est. payout</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>{req.id}</td>
                <td>{req.vehicle}</td>
                <td>{req.renter}</td>
                <td>{req.window}</td>
                <td>{formatCurrency(req.payout)}</td>
                <td>
                  <span className="status">{req.status}</span>
                </td>
                <td>
                  <div className="admin-actions-cell">
                    <button
                      type="button"
                      className="admin-action-btn approve"
                      onClick={() => updateRequest(req.id, "Confirmed")}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="admin-action-btn reject"
                      onClick={() => updateRequest(req.id, "Declined")}
                    >
                      Decline
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="owner-claim-bar">
          <div>
            <strong>Post-trip damage protection (5-business-day window)</strong>
            <p>
              Submit distant &amp; close-up photos online within 5 business days after trip end.
            </p>
          </div>
          <button type="button" className="button button-dark" onClick={reportOwnerIncident}>
            Report incident on completed trip
          </button>
        </div>
        {claimStatus && (
          <p className="owner-form-message" role="status" style={{ marginTop: 10 }}>
            {claimStatus}
          </p>
        )}
      </section>

      <section id="earnings" className="owner-vehicle-section">
        <div className="estimator-banner">
          <h2>Estimate your car&apos;s earnings</h2>
          <div className="estimator-bar">
            <label>
              <span>Make</span>
              <select value={make} onChange={(e) => handleMakeChange(e.target.value)}>
                {Object.keys(MAKE_MODELS).map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Model</span>
              <select value={model} onChange={(e) => setModel(e.target.value)}>
                {(MAKE_MODELS[make]?.models ?? ["Standard"]).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Year</span>
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                {["2025", "2024", "2023", "2022", "2021", "2020"].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Mileage</span>
              <select value={mileageBand} onChange={(e) => setMileageBand(e.target.value)}>
                {MILEAGE_BANDS.map((band) => (
                  <option key={band.label} value={band.label}>
                    {band.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Near</span>
              <input
                type="text"
                placeholder="Address"
                value={nearAddress}
                onChange={(e) => setNearAddress(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="estimator-submit-btn"
              aria-label="Calculate estimated earnings"
              onClick={() => setEstimatorExpanded(true)}
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          {estimatorExpanded && (
            <div className="estimator-results">
              <div className="estimator-modes">
                <strong>Rental mode</strong>
                <div className="estimator-mode-buttons">
                  <button
                    type="button"
                    className={rentalMode === "CONNECT" ? "is-active" : ""}
                    onClick={() => setRentalMode("CONNECT")}
                  >
                    Rentova Connect (+20% bookings)
                  </button>
                  <button
                    type="button"
                    className={rentalMode === "KEY_EXCHANGE" ? "is-active" : ""}
                    onClick={() => setRentalMode("KEY_EXCHANGE")}
                  >
                    Key exchange (meet driver)
                  </button>
                </div>
                <label className="estimator-days-slider">
                  <span>
                    Days shared per month: <strong>{sharedDays} days</strong>
                  </span>
                  <input
                    type="range"
                    min="4"
                    max="26"
                    value={sharedDays}
                    onChange={(e) => setSharedDays(Number(e.target.value))}
                  />
                </label>
              </div>

              <div className="earnings-output">
                <div>
                  <span>
                    {make} {model} ({year}) near {nearAddress || "Istanbul"}
                  </span>
                  <strong>{formatCurrency(grossMonthly)}</strong>
                </div>
                <div>
                  <span>Platform &amp; insurance fee (15%)</span>
                  <strong>−{formatCurrency(platformFee)}</strong>
                </div>
                <div className="earnings-net">
                  <span>Estimated monthly payout</span>
                  <strong>{formatCurrency(netMonthly)}</strong>
                </div>
                <a className="button button-lime" href="#vehicles">
                  List my car
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
