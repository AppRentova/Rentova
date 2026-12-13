"use client";

import { useEffect, useState } from "react";

type CaseRow = {
  ref: string;
  label: string;
  status: "Pending" | "Review" | "Flagged" | "Open" | "Approved" | "Rejected";
};

type AuditEntry = {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
};

const initialCases: CaseRow[] = [
  { ref: "KYC-2048", label: "Driving licence review", status: "Pending" },
  { ref: "CAR-8831", label: "Vehicle moderation", status: "Review" },
  { ref: "PAY-1029", label: "Authorization mismatch", status: "Flagged" },
  { ref: "DMG-4012", label: "Damage claim", status: "Open" },
];

const mockBookings = [
  { id: "BK-9041", vehicle: "Renault Clio", renter: "Elif D.", window: "2d · Kadıköy", status: "CONFIRMED" },
  { id: "BK-9042", vehicle: "Volvo XC40", renter: "Murat A.", window: "3d · Bakırköy", status: "PENDING" },
];

const mockPayments = [
  { id: "PAY-1029", booking: "BK-9041", amount: "TRY 2,890", state: "AUTHORIZED" },
  { id: "PAY-1030", booking: "BK-9042", amount: "TRY 7,440", state: "REQUIRES_REVIEW" },
];

export function AdminConsole() {
  const [cases, setCases] = useState<CaseRow[]>(initialCases);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: "aud_1",
      actor: "ops@rentova",
      action: "CASE_FLAGGED",
      target: "PAY-1029",
      timestamp: "10:15",
    },
  ]);

  useEffect(() => {
    fetch("/api/v1/claims")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const claims = payload?.data as
          | Array<{ id: string; reportedBy: string; description: string }>
          | undefined;
        if (!claims?.length) return;
        setCases((prev) => {
          const existingRefs = new Set(prev.map((c) => c.ref));
          const additions: CaseRow[] = claims
            .filter((c) => !existingRefs.has(c.id))
            .map((c) => ({
              ref: c.id,
              label: `${c.reportedBy} claim: ${c.description.slice(0, 48)}`,
              status: "Open",
            }));
          return [...additions, ...prev];
        });
      })
      .catch(() => {
        /* ignore network errors */
      });
  }, []);

  const decide = (ref: string, decision: "Approved" | "Rejected") => {
    setCases((prev) =>
      prev.map((item) => (item.ref === ref ? { ...item, status: decision } : item)),
    );
    const now = new Date().toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setAuditLogs((prev) => [
      {
        id: `aud_${Date.now()}_${ref}`,
        actor: "ops@rentova",
        action: decision === "Approved" ? "CASE_APPROVED" : "CASE_REJECTED",
        target: ref,
        timestamp: now,
      },
      ...prev,
    ]);
  };

  const pendingCount = cases.filter(
    (c) => c.status === "Pending" || c.status === "Review",
  ).length;
  const alertCount = cases.filter((c) => c.status === "Flagged" || c.status === "Open").length;

  return (
    <main className="dashboard-shell">
      <nav className="dashboard-nav" aria-label="Operations navigation">
        <strong>Operations</strong>
        <a href="#queue">Review queue</a>
        <a href="#bookings">Bookings</a>
        <a href="#payments">Payments</a>
        <a href="#audit">Audit log</a>
      </nav>
      <section className="dashboard-content">
        <h1 className="page-title">Operations without blind spots.</h1>
        <p className="page-lead">
          Mock administration data. Production access must use RBAC and MFA-ready
          authentication.
        </p>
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
            <span>Audit entries</span>
            <strong>{auditLogs.length}</strong>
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
              {cases.map((r) => (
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
                        className="admin-action-btn approve"
                        onClick={() => decide(r.ref, "Approved")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="admin-action-btn reject"
                        onClick={() => decide(r.ref, "Rejected")}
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

        <section id="bookings" className="owner-vehicle-section">
          <h2>Bookings monitor</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking</th>
                <th>Vehicle</th>
                <th>Renter</th>
                <th>Window</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockBookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.vehicle}</td>
                  <td>{b.renter}</td>
                  <td>{b.window}</td>
                  <td>
                    <span className="status">{b.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="payments" className="owner-vehicle-section">
          <h2>Payment authorizations</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Booking</th>
                <th>Amount</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {mockPayments.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.booking}</td>
                  <td>{p.amount}</td>
                  <td>
                    <span className="status">{p.state}</span>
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
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.timestamp}</td>
                  <td>{entry.actor}</td>
                  <td>{entry.action}</td>
                  <td>{entry.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </main>
  );
}
