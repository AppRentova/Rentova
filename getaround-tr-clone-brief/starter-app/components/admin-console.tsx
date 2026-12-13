"use client";

import { useEffect, useState } from "react";
import type {
  AdminAuditEntry,
  AdminBookingRecord,
  AdminPaymentRecord,
  AdminQueueCase,
  AdminVehicleRecord,
  VehicleModerationStatus,
} from "../lib/admin-store";
import { formatCurrency } from "../lib/i18n";
import type { PromoEntry } from "../lib/pricing";

type AdminPayload = {
  vehicles: AdminVehicleRecord[];
  bookings: AdminBookingRecord[];
  payments: AdminPaymentRecord[];
  promos: PromoEntry[];
  queueCases: AdminQueueCase[];
  auditLogs: AdminAuditEntry[];
};

export function AdminConsole() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetch("/api/v1/admin")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) setData(json.data);
      })
      .catch(() => {
        /* ignore */
      });
  }, []);

  const dispatchAdmin = async (body: Record<string, unknown>, message: string) => {
    setBusy(true);
    setFeedback("");
    try {
      const response = await fetch("/api/v1/admin", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await response.json();
      if (response.ok && json?.data) {
        setData(json.data);
        setFeedback(message);
      }
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <main className="dashboard-shell">
        <nav className="dashboard-nav" aria-label="Operations navigation">
          <strong>Operations</strong>
          <a href="#queue">Review queue</a>
          <a href="#vehicles">Vehicles</a>
          <a href="#bookings">Bookings</a>
          <a href="#payments">Payments</a>
          <a href="#reviews">Reviews</a>
          <a href="#promos">Promos</a>
          <a href="#audit">Audit log</a>
        </nav>
        <section className="dashboard-content">
          <h1 className="page-title">Operations without blind spots.</h1>
          <p className="page-lead">Loading operational store…</p>
        </section>
      </main>
    );
  }

  const pendingCount = data.queueCases.filter(
    (c) => c.status === "Pending" || c.status === "Review",
  ).length;
  const alertCount = data.queueCases.filter(
    (c) => c.status === "Flagged" || c.status === "Open",
  ).length;

  return (
    <main className="dashboard-shell">
      <nav className="dashboard-nav" aria-label="Operations navigation">
        <strong>Operations</strong>
        <a href="#queue">Review queue</a>
        <a href="#vehicles">Vehicles</a>
        <a href="#bookings">Bookings</a>
        <a href="#payments">Payments</a>
        <a href="#reviews">Reviews</a>
        <a href="#promos">Promos</a>
        <a href="#audit">Audit log</a>
      </nav>
      <section className="dashboard-content">
        <h1 className="page-title">Operations without blind spots.</h1>
        <p className="page-lead">
          Centralized operational panel controlling vehicle listings, reserved parking, Pro
          partner status, bookings, payment captures, reviews and promo codes.
        </p>

        {feedback && (
          <p className="login-message" role="status" style={{ marginBottom: 18 }}>
            {feedback}
          </p>
        )}

        <div className="data-grid">
          <div className="metric">
            <span>Open review queue</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="metric">
            <span>Risk &amp; claim alerts</span>
            <strong>{alertCount}</strong>
          </div>
          <div className="metric">
            <span>Live bookings / Audit entries</span>
            <strong>
              {data.bookings.length} / {data.auditLogs.length}
            </strong>
          </div>
        </div>

        <section id="queue" className="owner-vehicle-section">
          <h2>Review queue</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Case</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.queueCases.map((r) => (
                <tr key={r.ref}>
                  <td>{r.ref}</td>
                  <td>{r.label}</td>
                  <td>
                    <span className="status">{r.status}</span>
                  </td>
                  <td>
                    <div className="admin-actions-cell">
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            { type: "QUEUE_DECISION", ref: r.ref, decision: "Approved" },
                            `Approved ${r.ref}.`,
                          )
                        }
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn reject"
                        onClick={() =>
                          dispatchAdmin(
                            { type: "QUEUE_DECISION", ref: r.ref, decision: "Rejected" },
                            `Rejected ${r.ref}.`,
                          )
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="vehicles" className="owner-vehicle-section">
          <h2>Vehicle inventory &amp; moderation</h2>
          <p className="page-lead" style={{ marginBottom: 14 }}>
            Changes here update the live car detail and booking pages immediately.
          </p>
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Owner</th>
                <th>Daily rate</th>
                <th>Reserved parking</th>
                <th>Status</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              {data.vehicles.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.name}</strong> ({v.district})
                  </td>
                  <td>
                    {v.ownerName} {v.isProOwner ? "· Pro" : ""}
                  </td>
                  <td>{formatCurrency(v.dailyPrice)}</td>
                  <td>{v.reservedParking ? "Yes" : "No"}</td>
                  <td>
                    <span className="status">{v.moderationStatus}</span>
                  </td>
                  <td>
                    <div className="admin-actions-cell" style={{ flexWrap: "wrap" }}>
                      <select
                        aria-label={`Moderation status for ${v.name}`}
                        value={v.moderationStatus}
                        disabled={busy}
                        onChange={(e) =>
                          dispatchAdmin(
                            {
                              type: "VEHICLE_UPDATE",
                              vehicleId: v.id,
                              moderationStatus: e.target.value as VehicleModerationStatus,
                            },
                            `${v.name} status set to ${e.target.value}.`,
                          )
                        }
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="IN_REVIEW">IN_REVIEW</option>
                        <option value="PAUSED">PAUSED</option>
                      </select>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            {
                              type: "VEHICLE_UPDATE",
                              vehicleId: v.id,
                              reservedParking: !v.reservedParking,
                            },
                            `Updated reserved parking for ${v.name}.`,
                          )
                        }
                      >
                        Toggle parking
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            {
                              type: "VEHICLE_UPDATE",
                              vehicleId: v.id,
                              isProOwner: !v.isProOwner,
                            },
                            `Updated Pro badge for ${v.name}.`,
                          )
                        }
                      >
                        Toggle Pro
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            {
                              type: "VEHICLE_UPDATE",
                              vehicleId: v.id,
                              dailyPrice: v.dailyPrice + 100,
                            },
                            `Increased ${v.name} daily rate by TRY 100.`,
                          )
                        }
                      >
                        +TRY 100
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="bookings" className="owner-vehicle-section">
          <h2>Bookings monitor</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Plan / Extra km</th>
                <th>Total / Deposit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.vehicleName}</td>
                  <td>{b.driverName}</td>
                  <td>
                    {b.protectionPlan} · +{b.extraMileageKm} km
                    {b.promoCode ? ` · ${b.promoCode}` : ""}
                  </td>
                  <td>
                    {formatCurrency(b.totalAmount)} / Hold {formatCurrency(b.depositAmount)}
                  </td>
                  <td>
                    <span className="status">{b.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="payments" className="owner-vehicle-section">
          <h2>Payment authorizations &amp; deposit holds</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Booking</th>
                <th>Amount</th>
                <th>Deposit hold</th>
                <th>State</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.bookingId}</td>
                  <td>{formatCurrency(p.amount)}</td>
                  <td>{formatCurrency(p.depositHold)}</td>
                  <td>
                    <span className="status">{p.status}</span>
                  </td>
                  <td>
                    <div className="admin-actions-cell">
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            { type: "PAYMENT_ACTION", paymentId: p.id, status: "CAPTURED" },
                            `Captured payment ${p.id}.`,
                          )
                        }
                      >
                        Capture
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn reject"
                        onClick={() =>
                          dispatchAdmin(
                            { type: "PAYMENT_ACTION", paymentId: p.id, status: "REFUNDED" },
                            `Refunded payment ${p.id}.`,
                          )
                        }
                      >
                        Refund
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="reviews" className="owner-vehicle-section">
          <h2>Reviews moderation</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Reviewer</th>
                <th>Rating &amp; comment</th>
                <th>Visibility</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.vehicles.slice(0, 3).flatMap((v) =>
                v.reviews.map((rev) => (
                  <tr key={`${v.id}-${rev.id}`}>
                    <td>{v.name}</td>
                    <td>{rev.author}</td>
                    <td>
                      ★ {rev.rating} — {rev.comment}
                    </td>
                    <td>{rev.hidden ? "Hidden" : "Visible"}</td>
                    <td>
                      <button
                        type="button"
                        disabled={busy}
                        className="admin-action-btn approve"
                        onClick={() =>
                          dispatchAdmin(
                            {
                              type: "REVIEW_TOGGLE",
                              vehicleId: v.id,
                              reviewId: rev.id,
                              hidden: !rev.hidden,
                            },
                            rev.hidden ? "Restored review." : "Hid review from listing.",
                          )
                        }
                      >
                        {rev.hidden ? "Restore" : "Hide"}
                      </button>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </section>

        <section id="promos" className="owner-vehicle-section">
          <h2>Promo codes</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Offer</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.promos.map((promo) => (
                <tr key={promo.code}>
                  <td>
                    <strong>{promo.code}</strong>
                  </td>
                  <td>{promo.description}</td>
                  <td>
                    <span className="status">{promo.active ? "Active" : "Paused"}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={busy}
                      className="admin-action-btn approve"
                      onClick={() =>
                        dispatchAdmin(
                          { type: "PROMO_TOGGLE", code: promo.code, active: !promo.active },
                          `${promo.code} ${promo.active ? "paused" : "activated"}.`,
                        )
                      }
                    >
                      {promo.active ? "Pause" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="audit" className="owner-vehicle-section">
          <h2>Audit log</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data.auditLogs.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.timestamp}</td>
                  <td>{entry.actor}</td>
                  <td>{entry.action}</td>
                  <td>{entry.target}</td>
                  <td>{entry.detail ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </main>
  );
}
