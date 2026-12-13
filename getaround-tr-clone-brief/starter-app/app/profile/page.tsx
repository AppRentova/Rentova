"use client";

import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../components/auth-provider";
import { supabase } from "../../lib/supabase";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [kycStatus, setKycStatus] = useState<string>("PENDING");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/v1/verification")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.data?.status) setKycStatus(payload.data.status);
      })
      .catch(() => {
        /* ignore */
      });
  }, [user]);

  if (loading || !user) {
    return (
      <main className="profile-page">
        <p>Loading your profile…</p>
      </main>
    );
  }

  const name = String(
    user.user_metadata?.full_name || user.email?.split("@")[0] || "Rentova member",
  );

  const startVerification = async () => {
    setVerifying(true);
    try {
      const response = await fetch("/api/v1/verification", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          documentType: "DRIVING_LICENSE",
          licenseFrontReady: true,
          licenseBackReady: true,
          idDocumentReady: true,
          selfieVerified: true,
        }),
      });
      if (response.ok) {
        const json = await response.json();
        setKycStatus(json.data.status);
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="profile-page">
      <section className="profile-heading">
        <div className="profile-avatar">
          <UserRound aria-hidden="true" />
        </div>
        <div>
          <h1>{name}</h1>
          <p>Rentova member</p>
        </div>
        <button
          className="button profile-signout"
          type="button"
          onClick={async () => {
            await supabase?.auth.signOut();
            router.push("/");
            router.refresh();
          }}
        >
          <LogOut />
          Sign out
        </button>
      </section>
      <section className="profile-details">
        <h2>Account details</h2>
        <dl>
          <div>
            <dt>
              <Mail />
              Email
            </dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Account ID</dt>
            <dd>{user.id}</dd>
          </div>
          <div>
            <dt>
              <ShieldCheck />
              Driver verification
            </dt>
            <dd>
              <span>{kycStatus}</span>
              {kycStatus !== "APPROVED" && (
                <button
                  type="button"
                  className="button button-dark"
                  style={{ marginLeft: 14, minHeight: 36 }}
                  onClick={startVerification}
                  disabled={verifying}
                >
                  {verifying ? "Verifying…" : "Verify licence (mock)"}
                </button>
              )}
            </dd>
          </div>
        </dl>
        <div className="profile-quick-links">
          <Link className="button button-lime" href="/search">
            Find a car
          </Link>
          <Link className="button button-dark" href="/trips">
            My trips &amp; check-in
          </Link>
          <Link className="button button-dark" href="/owner">
            Owner workspace
          </Link>
        </div>
      </section>
    </main>
  );
}
