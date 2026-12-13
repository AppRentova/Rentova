import type { Metadata } from "next";
import Link from "next/link";
import { Camera, KeyRound, PhoneCall, ShieldCheck, Smartphone, UserCheck } from "lucide-react";

export const metadata: Metadata = { title: "Trust, Insurance & How It Works" };

export default function TrustPage() {
  return (
    <main className="page-shell">
      <h1 className="page-title">Trust and protection built into every trip.</h1>
      <p className="page-lead">
        Rentova combines verified drivers, transparent protection plans, photo-documented
        inspections and 24/7 roadside assistance so owners and renters stay protected.
      </p>

      <section className="trust-grid">
        <article className="metric">
          <UserCheck aria-hidden="true" />
          <h2>1. Mandatory Profile Verification</h2>
          <p>
            Before driving, renters verify front and back of a valid driving licence, a
            government ID or passport, and a live facial check. Only verified drivers are covered.
          </p>
        </article>
        <article className="metric">
          <Smartphone aria-hidden="true" />
          <h2>2. Rentova Connect vs. Key Exchange</h2>
          <p>
            Connect cars unlock directly from your phone 24/7 with keys stored inside the
            glovebox. Key Exchange cars require meeting the owner with your original physical
            licence.
          </p>
        </article>
        <article className="metric">
          <Camera aria-hidden="true" />
          <h2>3. Photo Check-in &amp; Check-out</h2>
          <p>
            Walkaround exterior photos plus odometer and fuel readings are required at pick-up and
            return. Skipping check-in voids damage protection.
          </p>
        </article>
      </section>

      <section className="owner-vehicle-section">
        <h2>Protection plans &amp; deductibles</h2>
        <p className="page-lead" style={{ marginBottom: 18 }}>
          Choose your protection tier before trip start. Plans cannot be modified mid-rental.
        </p>
        <table className="data-table">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Deductible cap</th>
              <th>Security deposit</th>
              <th>24/7 Roadside assistance</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Standard</strong>
              </td>
              <td>TRY 15,000</td>
              <td>Standard hold</td>
              <td>Included</td>
            </tr>
            <tr>
              <td>
                <strong>Plus</strong>
              </td>
              <td>TRY 7,500</td>
              <td>Reduced hold</td>
              <td>Included</td>
            </tr>
            <tr>
              <td>
                <strong>Premium</strong>
              </td>
              <td>TRY 3,000</td>
              <td>Lowest hold</td>
              <td>Included</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="trust-grid" style={{ marginTop: 36 }}>
        <article className="metric">
          <PhoneCall aria-hidden="true" />
          <h2>24/7 Roadside Assistance</h2>
          <p>
            Open your active trip in Rentova and tap Call Roadside Assistance to receive towing,
            onward travel or mechanical support.
          </p>
        </article>
        <article className="metric">
          <KeyRound aria-hidden="true" />
          <h2>Owner Protection &amp; 5-Day Claims</h2>
          <p>
            Owners report trip incidents online within 5 business days of return with one distant
            context photo and one close-up (~45cm) detail photo.
          </p>
        </article>
        <article className="metric">
          <ShieldCheck aria-hidden="true" />
          <h2>Ready to drive or share?</h2>
          <div className="profile-quick-links" style={{ marginTop: 14 }}>
            <Link className="button button-lime" href="/search">
              Search nearby cars
            </Link>
            <Link className="button button-dark" href="/owner">
              List your car
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
