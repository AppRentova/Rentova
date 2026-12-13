import Link from "next/link";
import { OwnerOperations } from "../../components/owner-operations";
import { OwnerVehicleManager } from "../../components/owner-vehicle-manager";

const rows = [
  ["Renault Clio", "Active (Connect)", "8 bookings"],
  ["Toyota Corolla", "In review", "—"],
  ["Fiat Egea", "Paused", "3 bookings"],
];

export default function OwnerPage() {
  return (
    <main className="dashboard-shell">
      <nav className="dashboard-nav" aria-label="Owner navigation">
        <strong>Owner workspace</strong>
        <a href="#overview">Overview</a>
        <a href="#vehicles">Vehicles</a>
        <a href="#calendar">Calendar</a>
        <a href="#earnings">Earnings</a>
        <a href="/owner/list" className="button button-lime">List a new car <span style={{ marginLeft: 6 }}>+</span></a>
      </nav>
      <section className="dashboard-content" id="overview">
        <h1 className="page-title">Your fleet, one clear view.</h1>
        <div className="data-grid">
          <div className="metric">
            <span>Illustrative earnings</span>
            <strong>TRY 18,420</strong>
          </div>
          <div className="metric">
            <span>Upcoming bookings</span>
            <strong>7</strong>
          </div>
          <div className="metric">
            <span>Utilisation</span>
            <strong>64%</strong>
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Status</th>
              <th>Activity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                <td>{row[0]}</td>
                <td>
                  <span className="status">{row[1]}</span>
                </td>
                <td>{row[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <OwnerVehicleManager />
        <OwnerOperations />
      </section>
    </main>
  );
}
