"use client";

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

  // Earnings calculator state
  const [cityMultiplier, setCityMultiplier] = useState(1);
  const [segmentBaseRate, setSegmentBaseRate] = useState(1450);
  const [sharedDays, setSharedDays] = useState(14);
  const [useConnect, setUseConnect] = useState(true);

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
      setClaimStatus(
        `Claim ${json.data.id} opened (${json.data.deadlineNote})`,
      );
    } catch {
      setClaimStatus("Could not submit owner claim.");
    }
  };

  const connectBoost = useConnect ? 1.2 : 1;
  const grossMonthly = Math.round(segmentBaseRate * sharedDays * cityMultiplier * connectBoost);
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
        <h2>Owner earnings calculator &amp; payouts</h2>
        <p className="page-lead" style={{ marginBottom: 18 }}>
          Estimate monthly net payouts based on city demand, vehicle segment and Rentova Connect
          24/7 availability.
        </p>

        <div className="earnings-calculator">
          <div className="earnings-inputs">
            <label>
              <span>City</span>
              <select
                value={cityMultiplier}
                onChange={(e) => setCityMultiplier(Number(e.target.value))}
              >
                <option value="1">Istanbul</option>
                <option value="0.9">Ankara</option>
                <option value="0.95">Izmir</option>
                <option value="1.05">Antalya</option>
              </select>
            </label>
            <label>
              <span>Vehicle segment</span>
              <select
                value={segmentBaseRate}
                onChange={(e) => setSegmentBaseRate(Number(e.target.value))}
              >
                <option value="1250">City Compact (TRY 1,250/day)</option>
                <option value="1450">SUV / Crossover (TRY 1,450/day)</option>
                <option value="2100">Executive / EV (TRY 2,100/day)</option>
              </select>
            </label>
            <label>
              <span>Days shared per month: {sharedDays} days</span>
              <input
                type="range"
                min="4"
                max="26"
                value={sharedDays}
                onChange={(e) => setSharedDays(Number(e.target.value))}
              />
            </label>
            <label className="walkaround-item">
              <input
                type="checkbox"
                checked={useConnect}
                onChange={(e) => setUseConnect(e.target.checked)}
              />
              Enable Rentova Connect (+20% utilisation)
            </label>
          </div>

          <div className="earnings-output">
            <div>
              <span>Estimated gross revenue</span>
              <strong>{formatCurrency(grossMonthly)}</strong>
            </div>
            <div>
              <span>Platform &amp; insurance fee (15%)</span>
              <strong>-{formatCurrency(platformFee)}</strong>
            </div>
            <div className="earnings-net">
              <span>Estimated monthly payout</span>
              <strong>{formatCurrency(netMonthly)}</strong>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
